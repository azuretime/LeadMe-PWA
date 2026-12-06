package com.leadme.app;

import android.media.AudioManager;
import android.os.Bundle;
import android.webkit.WebSettings;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        configureWebViewAudio();
    }

    private void configureWebViewAudio() {
        if (this.bridge == null) {
            return;
        }
        WebView webView = this.bridge.getWebView();
        if (webView == null) {
            return;
        }
        // Allow Web Audio chimes and recorded voice clips to play without requiring a fresh user gesture.
        // BridgeWebChromeClient remains attached to handle microphone (AUDIO_CAPTURE) permission requests.
        WebSettings settings = webView.getSettings();
        settings.setMediaPlaybackRequiresUserGesture(false);
    }
}
