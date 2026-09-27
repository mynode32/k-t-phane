import requests


class FakeResponse:
    def __init__(self, content: bytes):
        self.content = content

    def raise_for_status(self):
        pass


def test_fetch_page_retries_a_transient_connection_error(isolated_repo, monkeypatch):
    """Regression: a real multi-hour run hit a mid-run ConnectionResetError
    from the server and crashed the whole remaining download -- a transient
    failure must be retried, not fatal."""
    import download_tefsirkutuphanesi as dt

    monkeypatch.setattr(dt, "CACHE_DIR", isolated_repo / "data" / "raw" / "tefsirkutuphanesi")
    monkeypatch.setattr(dt.time, "sleep", lambda s: None)

    calls = {"n": 0}

    def flaky_get(url, timeout=30):
        calls["n"] += 1
        if calls["n"] < 3:
            raise requests.exceptions.ConnectionError("Connection aborted")
        return FakeResponse(b"<p>tefsir</p>")

    monkeypatch.setattr(dt._session, "get", flaky_get)

    assert dt.fetch_page(1, 1, 1) == b"<p>tefsir</p>"
    assert calls["n"] == 3


def test_fetch_page_refetches_a_cached_file_truncated_mid_write(isolated_repo, monkeypatch):
    """Regression: the real run got killed by the OS under memory pressure
    mid-download, leaving a truncated .htm (cut off mid UTF-8 byte sequence)
    on disk. A naive "file exists -> trust it" cache check would serve that
    broken page forever; it must be detected and re-fetched instead."""
    import download_tefsirkutuphanesi as dt

    monkeypatch.setattr(dt, "CACHE_DIR", isolated_repo / "data" / "raw" / "tefsirkutuphanesi")
    path = dt.page_cache_path(15, 3, 10)
    path.parent.mkdir(parents=True)
    # "İ" (Turkish capital İ) is 0xC4 0xB0 in UTF-8; writing only its first
    # byte reproduces the exact truncated-multi-byte-sequence failure seen live.
    path.write_bytes("gerçek tefsir metni İ".encode("utf-8")[:-1])

    calls = []
    monkeypatch.setattr(dt._session, "get", lambda url, timeout=30: calls.append(url) or FakeResponse(b"<p>tam metin</p>"))

    result = dt.fetch_page(15, 3, 10)
    assert result == b"<p>tam metin</p>"
    assert len(calls) == 1, "a truncated cache file must trigger exactly one re-fetch"
    assert path.read_bytes() == b"<p>tam metin</p>"


def test_fetch_page_gives_up_after_max_retries(isolated_repo, monkeypatch):
    import download_tefsirkutuphanesi as dt

    monkeypatch.setattr(dt, "CACHE_DIR", isolated_repo / "data" / "raw" / "tefsirkutuphanesi")
    monkeypatch.setattr(dt.time, "sleep", lambda s: None)
    monkeypatch.setattr(
        dt._session, "get", lambda url, timeout=30: (_ for _ in ()).throw(requests.exceptions.ConnectionError("down"))
    )

    try:
        dt.fetch_page(1, 1, 1)
        assert False, "should have raised"
    except requests.exceptions.ConnectionError:
        pass
    assert not dt.page_cache_path(1, 1, 1).exists()


def test_page_url_and_cache_path_use_zero_padded_segments():
    import download_tefsirkutuphanesi as dt

    assert dt.page_url(1, 2, 3) == "https://tefsirkutuphanesi.net/Kitaplar/Tefsir/01/002/003.htm"
    assert dt.page_url(18, 114, 6) == "https://tefsirkutuphanesi.net/Kitaplar/Tefsir/18/114/006.htm"
    path = dt.page_cache_path(1, 2, 3)
    assert path.parts[-3:] == ("01", "002", "003.htm")


def test_fetch_page_only_hits_the_network_once_per_page(isolated_repo, monkeypatch):
    import download_tefsirkutuphanesi as dt

    monkeypatch.setattr(dt, "CACHE_DIR", isolated_repo / "data" / "raw" / "tefsirkutuphanesi")

    calls = []

    def fake_get(url, timeout=30):
        calls.append(url)
        return FakeResponse(b"<p>1 test tefsiri</p>")

    monkeypatch.setattr(dt._session, "get", fake_get)

    first = dt.fetch_page(1, 1, 1)
    second = dt.fetch_page(1, 1, 1)

    assert first == second == b"<p>1 test tefsiri</p>"
    assert len(calls) == 1, "a cached page must not be re-fetched over the network"
    assert dt.page_cache_path(1, 1, 1).exists()


def test_download_book_only_sleeps_for_pages_actually_fetched_over_the_network(isolated_repo, monkeypatch):
    """Resuming an interrupted download must not re-throttle already-cached
    pages -- otherwise every resume pays the full delay again for nothing."""
    import download_tefsirkutuphanesi as dt

    monkeypatch.setattr(dt, "CACHE_DIR", isolated_repo / "data" / "raw" / "tefsirkutuphanesi")
    monkeypatch.setattr(dt._session, "get", lambda url, timeout=30: FakeResponse(b"<p>tefsir</p>"))
    sleeps = []
    monkeypatch.setattr(dt.time, "sleep", lambda s: sleeps.append(s))

    ayah_counts = {1: 3}
    fetched = dt.download_book(1, ayah_counts, delay=0.5)
    assert fetched == 3
    assert len(sleeps) == 3

    sleeps.clear()
    fetched_again = dt.download_book(1, ayah_counts, delay=0.5)
    assert fetched_again == 0
    assert len(sleeps) == 0


def test_get_ayah_counts_reads_from_quran_db(isolated_repo):
    import common
    import download_tefsirkutuphanesi as dt

    conn = common.open_db("quran")
    conn.execute(
        "INSERT INTO surahs (number, name_ar, name_tr, ayah_count, revelation_place) VALUES (1, 'الفاتحة', 'Fâtiha', 7, 'Mekke')"
    )
    conn.execute(
        "INSERT INTO surahs (number, name_ar, name_tr, ayah_count, revelation_place) VALUES (114, 'الناس', 'Nâs', 6, 'Mekke')"
    )
    conn.commit()

    assert dt.get_ayah_counts() == {1: 7, 114: 6}
