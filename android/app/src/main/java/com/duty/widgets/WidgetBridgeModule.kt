package com.duty.widgets

import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Intent
import android.util.Log
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class WidgetBridgeModule(reactContext: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactContext) {

  override fun getName(): String = "WidgetBridge"

  @ReactMethod
  fun syncActiveTasks(tasksJson: String) {
    Log.d("WidgetBridge", "Received tasks JSON: $tasksJson")
    WidgetService.saveActiveTasksJson(reactApplicationContext, tasksJson)
    refreshWidget()
  }

  @ReactMethod
  fun refreshWidget() {
    val context = reactApplicationContext
    val manager = AppWidgetManager.getInstance(context)
    val ids = manager.getAppWidgetIds(ComponentName(context, WidgetProvider::class.java))
    if (ids.isEmpty()) return

    val intent = Intent(context, WidgetProvider::class.java).apply {
      action = WidgetProvider.ACTION_REFRESH_WIDGET
      putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, ids)
    }
    context.sendBroadcast(intent)
  }
}
