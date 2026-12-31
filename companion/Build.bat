@echo off
setlocal
cd /d "%~dp0"
set "TOOLS=%LOCALAPPDATA%\IOM-Android"
if exist "%TOOLS%\jdk\bin\java.exe" if exist "%TOOLS%\sdk\platforms\android-36\android.jar" (
    set "JAVA_HOME=%TOOLS%\jdk"
    set "ANDROID_HOME=%TOOLS%\sdk"
    set "ANDROID_USER_HOME=%TOOLS%\android-user"
    set "GRADLE_USER_HOME=%TOOLS%\gradle-home"
)
if exist "%TOOLS%\gradle-8.11.1\bin\gradle.bat" (
    call "%TOOLS%\gradle-8.11.1\bin\gradle.bat" :app:assembleDebug :app:lintDebug
) else (
    call gradlew.bat :app:assembleDebug :app:lintDebug
)
exit /b %errorlevel%
