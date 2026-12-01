package com.spy

import android.content.Context
import android.content.SharedPreferences
import com.facebook.react.bridge.ReactApplicationContext
import com.spy.specs.NativeSpyStorageSpec

/** Oyuncu adlarını, ayarları ve puanları telefonda saklayan küçük anahtar/değer deposu. */
class SpyStorageModule(reactContext: ReactApplicationContext) :
    NativeSpyStorageSpec(reactContext) {

  private val prefs: SharedPreferences
    get() = reactApplicationContext.getSharedPreferences("spy", Context.MODE_PRIVATE)

  override fun getName(): String = NAME

  override fun getItem(key: String): String? = prefs.getString(key, null)

  override fun setItem(key: String, value: String) {
    prefs.edit().putString(key, value).apply()
  }

  override fun removeItem(key: String) {
    prefs.edit().remove(key).apply()
  }

  companion object {
    const val NAME = "SpyStorage"
  }
}
