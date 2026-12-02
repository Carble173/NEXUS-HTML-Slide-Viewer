# NEXUS WebShape — WebView2 prototype

This prototype opens a separate Windows browser window powered by Microsoft Edge WebView2. You can move and resize it freely over a PowerPoint slide, navigate websites, click, scroll, and type.

**Important:** This first build is a companion browser window, not a true PowerPoint shape. It does not automatically follow slide-object dragging and is not stored inside the slide. True in-slide WebView2 shape integration needs a dedicated native/COM hosting design.

## Requirements
- Windows 10 or 11
- Microsoft Edge WebView2 Runtime
- PowerPoint Desktop with macros permitted (only needed for the VBA launcher)
- GitHub Actions enabled for this repository (cloud build)

## Build locally (optional)
Open `NEXUS.WebShape` in a terminal and run:

```powershell
dotnet restore
dotnet publish -c Release -r win-x64 --self-contained true -o publish
```

## Use the GitHub Actions build
1. Open the repository's **Actions** tab.
2. Select **Build NEXUS WebShape (Windows)**.
3. Wait for the workflow to finish successfully.
4. Open the run and download the `NEXUS-WebShape-Windows` artifact.
5. Extract it. Run `NEXUS.WebShape.exe`.

## PowerPoint launcher
1. Copy the published application files to a stable folder, for example `C:\NEXUS\WebShape\`.
2. In PowerPoint press **Alt+F11**, then **Insert → Module**.
3. Import `NEXUS_WebShape_Launcher.bas`, or paste its contents into the module.
4. If needed, change `NEXUS_WEBSHAPE_EXE` to the actual EXE path.
5. Run `NEXUS_OpenWebShape` using **Alt+F8**.

The app does not bypass website, school, network, or browser restrictions.
