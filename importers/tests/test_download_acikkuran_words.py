import requests


class FakeResponse:
    def __init__(self, content: bytes):
        self.content = content

    def raise_for_status(self):
        pass


def test_page_url_uses_plain_numeric_path():
    import download_acikkuran_words as da

    assert da.page_url(2, 282) == "https://acikkuran.com/2/282.md"
    assert da.page_url(1, 1) == "https://acikkuran.com/1/1.md"


def test_page_cache_path_zero_pads_segments():
    import download_acikkuran_words as da

    path = da.page_cache_path(2, 282)
    assert path.parts[-2:] == ("002", "282.md")


def test_fetch_page_only_hits_the_network_once_per_page(isolated_repo, monkeypatch):
    import download_acikkuran_words as da

    monkeypatch.setattr(da, "CACHE_DIR", isolated_repo / "data" / "raw" / "acikkuran")

    calls = []

    def fake_get(url, timeout=30):
        calls.append(url)
        return FakeResponse("## Kelimeler\ntest".encode("utf-8"))

    monkeypatch.setattr(da._session, "get", fake_get)

    first = da.fetch_page(1, 1)
    second = da.fetch_page(1, 1)

    assert first == second == "## Kelimeler\ntest"
    assert len(calls) == 1, "a cached page must not be re-fetched over the network"


def test_fetch_page_retries_a_transient_connection_error(isolated_repo, monkeypatch):
    import download_acikkuran_words as da

    monkeypatch.setattr(da, "CACHE_DIR", isolated_repo / "data" / "raw" / "acikkuran")
    monkeypatch.setattr(da.time, "sleep", lambda s: None)

    calls = {"n": 0}

    def flaky_get(url, timeout=30):
        calls["n"] += 1
        if calls["n"] < 3:
            raise requests.exceptions.ConnectionError("Connection aborted")
        return FakeResponse("## Kelimeler\ntest".encode("utf-8"))

    monkeypatch.setattr(da._session, "get", flaky_get)

    assert da.fetch_page(1, 1) == "## Kelimeler\ntest"
    assert calls["n"] == 3


def test_fetch_page_refetches_a_cached_file_truncated_mid_write(isolated_repo, monkeypatch):
    import download_acikkuran_words as da

    monkeypatch.setattr(da, "CACHE_DIR", isolated_repo / "data" / "raw" / "acikkuran")
    path = da.page_cache_path(1, 1)
    path.parent.mkdir(parents=True)
    path.write_bytes("## Kelimeler İ".encode("utf-8")[:-1])

    calls = []
    monkeypatch.setattr(
        da._session, "get", lambda url, timeout=30: calls.append(url) or FakeResponse("tam metin İ".encode("utf-8"))
    )

    result = da.fetch_page(1, 1)
    assert result == "tam metin İ"
    assert len(calls) == 1


def test_download_all_only_sleeps_for_pages_actually_fetched_over_the_network(isolated_repo, monkeypatch):
    import download_acikkuran_words as da

    monkeypatch.setattr(da, "CACHE_DIR", isolated_repo / "data" / "raw" / "acikkuran")
    monkeypatch.setattr(da._session, "get", lambda url, timeout=30: FakeResponse(b"## Kelimeler\ntest"))
    sleeps = []
    monkeypatch.setattr(da.time, "sleep", lambda s: sleeps.append(s))

    fetched = da.download_all({1: 3}, delay=0.5)
    assert fetched == 3
    assert len(sleeps) == 3

    sleeps.clear()
    fetched_again = da.download_all({1: 3}, delay=0.5)
    assert fetched_again == 0
    assert len(sleeps) == 0
