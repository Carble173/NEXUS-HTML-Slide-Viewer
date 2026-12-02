using System;
using System.Windows.Forms;

namespace NEXUS.WebShape;

internal static class Program
{
    [STAThread]
    private static void Main(string[] args)
    {
        ApplicationConfiguration.Initialize();
        string? startUrl = args.Length > 0 ? args[0] : null;
        Application.Run(new BrowserForm(startUrl));
    }
}
