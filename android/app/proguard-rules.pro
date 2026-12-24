# YYC³ MoYu（沫语）Android Release R8 规则
#
# Capacitor Android 库已通过 consumerProguardFiles 提供插件/注解 keep 规则；
# 此处补充应用侧 WebView JS 接口与关键反射保底规则，确保 R8 full mode 下
# Bridge、插件注册（capacitor.plugins.json 反射加载）与 JS 调用正常。

# 保留崩溃堆栈行号（mapping.txt 随 release 构建生成，用于问题定位）
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile

# WebView JavascriptInterface 方法可被 JS 反射调用
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# Capacitor 插件通过 Class.forName / 注解反射加载，保底保留
-keep public class * extends com.getcapacitor.Plugin { *; }
-keep @com.getcapacitor.annotation.CapacitorPlugin public class * {
    @com.getcapacitor.annotation.PermissionCallback <methods>;
    @com.getcapacitor.annotation.ActivityCallback <methods>;
    @com.getcapacitor.annotation.Permission <methods>;
    @com.getcapacitor.PluginMethod public <methods>;
}
-keep @interface com.getcapacitor.annotation.** { *; }
-keep @interface com.getcapacitor.PluginMethod { *; }
-keepclassmembers class * extends com.getcapacitor.Plugin {
    @com.getcapacitor.annotation.ActivityCallback <methods>;
    @com.getcapacitor.annotation.PermissionCallback <methods>;
}

# Cordova 兼容桥接（Capacitor 库内置 consumer rules 的兜底）
-keep public class * extends org.apache.cordova.* {
    public <methods>;
    public <fields>;
}
