$Cloudflared = "C:\Program Files (x86)\cloudflared\cloudflared.exe"
$Log = "C:\Projetos\agroinova-angola\logs\agroia-cloudflare.log"

"[$(Get-Date)] A iniciar Cloudflare Tunnel AGROIA" | Out-File $Log -Append
& $Cloudflared tunnel --url http://127.0.0.1:11435 2>&1 |
    Tee-Object -FilePath $Log -Append
