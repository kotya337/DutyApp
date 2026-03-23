package com.duty.widgets

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject

object WidgetService {
  private const val PREFS_NAME = "duty_widget_prefs"
  const val KEY_ACTIVE_TASKS_JSON = "active_tasks_json"

  data class WidgetTask(
    val id: String,
    val title: String,
    val deadline: Long,
    val priority: String,
    val status: String
  )

  fun saveActiveTasksJson(context: Context, tasksJson: String) {
    val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
    prefs.edit()
      .putString(KEY_ACTIVE_TASKS_JSON, tasksJson)
      .apply()
  }

  fun getFirstActiveTask(context: Context): WidgetTask? {
    val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
    val json = prefs.getString(KEY_ACTIVE_TASKS_JSON, null) ?: return null

    return try {
      val array = JSONArray(json)
      var fallback: WidgetTask? = null
      for (i in 0 until array.length()) {
        val item = array.optJSONObject(i) ?: continue
        val task = item.toWidgetTaskOrNull() ?: continue
        if (task.status == "active") return task
        if (fallback == null) fallback = task
      }
      fallback
    } catch (_: Exception) {
      null
    }
  }

  private fun JSONObject.toWidgetTaskOrNull(): WidgetTask? {
    val id = optString("id", "")
    val title = optString("title", "")
    val deadline = optLong("deadline", 0L)
    val priority = optString("priority", "")
    val status = optString("status", "")
    if (id.isBlank() || title.isBlank() || deadline <= 0L || status.isBlank()) return null
    return WidgetTask(
      id = id,
      title = title,
      deadline = deadline,
      priority = priority,
      status = status
    )
  }
}
