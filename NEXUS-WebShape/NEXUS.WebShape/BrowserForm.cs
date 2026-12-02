using Microsoft.Web.WebView2.WinForms;
using System;
using System.Drawing;
using System.Threading.Tasks;
using System.Windows.Forms;

namespace NEXUS.WebShape;

public sealed class BrowserForm : Form
{
    private readonly TextBox address = new();
    private readonly Button go = new();
    private readonly Button back = new();
    private readonly Button forward = new();
    private readonly Button reload = new();
    private readonly Label status = new();
    private readonly WebView2 web = new();
    private readonly string initialUrl;

    public BrowserForm(string? startUrl)
    {
        initialUrl = NormalizeUrl(startUrl ?? "https://example.com");

        Text = "NEXUS WebShape — Live Website";
        StartPosition = FormStartPosition.CenterScreen;
        Size = new Size(1050, 700);
        MinimumSize = new Size(480, 320);
        BackColor = Color.FromArgb(24, 27, 34);
        ForeColor = Color.White;
        Font = new Font("Segoe UI", 9F);

        var toolbar = new Panel
        {
            Dock = DockStyle.Top,
            Height = 48,
            BackColor = Color.FromArgb(32, 36, 45),
            Padding = new Padding(8, 7, 8, 7)
        };

        StyleButton(back, "←", 36);
        StyleButton(forward, "→", 36);
        StyleButton(reload, "⟳", 36);
        StyleButton(go, "Go", 54);

        address.Dock = DockStyle.Fill;
        address.BorderStyle = BorderStyle.FixedSingle;
        address.Font = new Font("Segoe UI", 10F);
        address.Text = initialUrl;

        var nav = new FlowLayoutPanel
        {
            Dock = DockStyle.Left,
            Width = 174,
            FlowDirection = FlowDirection.LeftToRight,
            WrapContents = false,
            BackColor = toolbar.BackColor
        };
        nav.Controls.Add(back);
        nav.Controls.Add(forward);
        nav.Controls.Add(reload);

        var goPanel = new Panel { Dock = DockStyle.Right, Width = 62, BackColor = toolbar.BackColor };
        go.Dock = DockStyle.Fill;
        goPanel.Controls.Add(go);

        var addressHost = new Panel { Dock = DockStyle.Fill, Padding = new Padding(5, 3, 5, 3), BackColor = toolbar.BackColor };
        addressHost.Controls.Add(address);

        toolbar.Controls.Add(addressHost);
        toolbar.Controls.Add(goPanel);
        toolbar.Controls.Add(nav);

        status.Dock = DockStyle.Bottom;
        status.Height = 22;
        status.Text = "Starting Microsoft Edge WebView2…";
        status.Padding = new Padding(8, 2, 8, 2);
        status.BackColor = Color.FromArgb(32, 36, 45);
        status.ForeColor = Color.Gainsboro;

        web.Dock = DockStyle.Fill;
        web.DefaultBackgroundColor = Color.White;

        Controls.Add(web);
        Controls.Add(status);
        Controls.Add(toolbar);

        go.Click += (_, _) => NavigateFromAddress();
        address.KeyDown += (_, e) =>
        {
            if (e.KeyCode == Keys.Enter)
            {
                NavigateFromAddress();
                e.SuppressKeyPress = true;
            }
        };
        back.Click += (_, _) => { if (web.CoreWebView2?.CanGoBack == true) web.CoreWebView2.GoBack(); };
        forward.Click += (_, _) => { if (web.CoreWebView2?.CanGoForward == true) web.CoreWebView2.GoForward(); };
        reload.Click += (_, _) => web.CoreWebView2?.Reload();

        Shown += async (_, _) => await InitializeBrowserAsync();
    }

    private static void StyleButton(Button button, string caption, int width)
    {
        button.Text = caption;
        button.Width = width;
        button.Height = 30;
        button.FlatStyle = FlatStyle.Flat;
        button.FlatAppearance.BorderColor = Color.FromArgb(75, 83, 98);
        button.BackColor = Color.FromArgb(47, 54, 66);
        button.ForeColor = Color.White;
        button.Margin = new Padding(2, 0, 2, 0);
        button.Cursor = Cursors.Hand;
    }

    private async Task InitializeBrowserAsync()
    {
        try
        {
            await web.EnsureCoreWebView2Async();
            web.CoreWebView2.NavigationStarting += (_, e) => status.Text = "Loading: " + e.Uri;
            web.CoreWebView2.NavigationCompleted += (_, e) =>
                status.Text = e.IsSuccess ? "Ready" : "Navigation did not complete: " + e.WebErrorStatus;
            web.CoreWebView2.NewWindowRequested += (_, e) =>
            {
                e.Handled = true;
                web.CoreWebView2.Navigate(e.Uri);
            };
            web.CoreWebView2.Settings.AreDefaultContextMenusEnabled = true;
            web.CoreWebView2.Settings.AreDevToolsEnabled = true;
            web.CoreWebView2.Navigate(initialUrl);
            address.Text = initialUrl;
        }
        catch (Exception ex)
        {
            status.Text = "WebView2 could not start.";
            MessageBox.Show(
                "NEXUS WebShape could not initialize Microsoft Edge WebView2.\n\n" +
                ex.Message +
                "\n\nCheck that the Microsoft Edge WebView2 Runtime is installed.",
                "NEXUS WebShape",
                MessageBoxButtons.OK,
                MessageBoxIcon.Error);
        }
    }

    private void NavigateFromAddress()
    {
        string url = NormalizeUrl(address.Text);
        address.Text = url;
        if (web.CoreWebView2 is not null)
            web.CoreWebView2.Navigate(url);
    }

    private static string NormalizeUrl(string value)
    {
        value = value.Trim();
        if (string.IsNullOrWhiteSpace(value))
            return "https://example.com";

        if (!value.Contains("://", StringComparison.Ordinal))
            value = "https://" + value;

        return Uri.TryCreate(value, UriKind.Absolute, out var uri) &&
               (uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps)
            ? uri.ToString()
            : "https://example.com";
    }
}
