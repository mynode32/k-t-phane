package com.kutuphanem.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(KutuphanemDbPlugin.class);
        // Capacitor's Bridge natively reads CapWebViewSettings.serverBasePath BEFORE first loadUrl
        // and automatically resets stale OTA paths whenever a new APK binary is installed (!isNewBinary()).
        super.onCreate(savedInstanceState);
    }
}
