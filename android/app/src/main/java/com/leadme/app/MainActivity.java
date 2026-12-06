package com.leadme.app;

import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.media.AudioManager;
import android.os.Bundle;
import android.view.View;
import android.webkit.WebSettings;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        applySafeAreaInsets();
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        configureWebViewAudio();
    }

    private void applySafeAreaInsets() {
        int creamBackground = Color.parseColor("#FAF6F2");
        getWindow().setBackgroundDrawable(new ColorDrawable(creamBackground));
        getWindow().getDecorView().setBackgroundColor(creamBackground);

        View contentView = findViewById(android.R.id.content);
        if (contentView == null) {
            return;
        }
        contentView.setBackgroundColor(creamBackground);
        ViewCompat.setOnApplyWindowInsetsListener(contentView, (view, windowInsets) -> {
            Insets insets = windowInsets.getInsets(
                WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.ime()
            );
            view.setPadding(insets.left, insets.top, insets.right, insets.bottom);
            return WindowInsetsCompat.CONSUMED;
        });
        ViewCompat.requestApplyInsets(contentView);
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
