# Live domain assignments and verification

GoDaddy's DNS tab for tryplayground.net identifies **Vercel** as DNS provider. The active nameservers reported by Vercel are ns1.vercel-dns.com and ns2.vercel-dns.com. At GoDaddy open Domain Portfolio → tryplayground.net → DNS → DNS Records to confirm delegation. **There are zero GoDaddy records to add with this delegation.** Keep the existing nameservers, registration and renewal settings.

All five HTTPS addresses opened in the browser on 7 December 2026. The production projects belong to Prabh projects; the authoritative Vercel DNS zone belongs to a separate team. Five provider-issued TXT records at _vercel.tryplayground.net verified the project assignments. All 17 pre-existing zone records were still present with their original names, types and values after the change.

The apex and www previously had unverified assignments on the older playground project, with the apex redirecting to www. Both were moved to the landing project with owner approval. The old project's playground-theta-red.vercel.app address remains assigned.

| Owner-relative name | Verified live assignment | Vercel-issued DNS guidance if external DNS is ever required |
| --- | --- | --- |
| @ | playgrounds-tester-landing-website | A 216.150.1.1 and A 216.150.16.1 |
| www | Same landing project, permanent 308 redirect to https://tryplayground.net | CNAME 5cf0c2db0e24a5f6.vercel-dns-016.com. |
| app | market-research | CNAME 02682207c9bde711.vercel-dns-017.com. |
| meet | playground-meet | CNAME 60b52bfd280ecf7e.vercel-dns-017.com. |
| crm | crmsystem, temporary 307 redirect to crmsystem-seven.vercel.app | CNAME 0b3b70c442e05ebb.vercel-dns-017.com. |

These are provider recommendations recorded on 7 December 2026. With Vercel-managed DNS and working resolution, check project assignment first. Keep the project's default vercel.app URLs. Obtain any ownership TXT challenge directly from the target project's Domains screen and copy its exact name and value to Vercel DNS. The production project must be verified for the exact hostname. Keep each current verification record distinguishable from other TXT values on the same name.

## Observed routes

| Request | HTTPS result |
| --- | --- |
| https://tryplayground.net/ | 200, landing homepage |
| https://www.tryplayground.net/ | 308 to the apex, then 200. /about?check=domain retained its path and query. |
| https://app.tryplayground.net/ | 307 to /founder on the same host, then 200, Playground dashboard |
| https://meet.tryplayground.net/ | 200, Playground Meet |
| https://crm.tryplayground.net/ | 307 to the existing CRM origin, then 200. /login also resolves there. A signed-out GET of /v1/projects follows the redirect and returns 401. |

CRM uses the existing origin and its existing session. Direct CRM hosting on the branded hostname remains subject to the security and Oracle/Vercel review in DEPLOYMENT.md. This change verifies website entry points. Provider callbacks, email delivery, media sessions and hosted signup have separate checks in ENVIRONMENT.md and DEPLOYMENT.md.

## Rechecking or rolling back

Use the appropriate Vercel team's project Domains screen for routing and the authoritative team's DNS screen for TXT verification. Preserve the default vercel.app addresses. For rollback, disconnect only the affected custom hostname or restore its previous project redirect. Recreating the older pending apex/www assignments would restore their prior unavailable state. Remove only the matching new TXT value if its verification is intentionally retired. Preserve all pre-existing DNS records.

```powershell
Resolve-DnsName tryplayground.net -Type NS
foreach ($hostName in 'tryplayground.net','www.tryplayground.net','app.tryplayground.net','meet.tryplayground.net','crm.tryplayground.net') {
  Resolve-DnsName $hostName -Type A -Server ns1.vercel-dns.com
  Resolve-DnsName $hostName -Type A -Server 1.1.1.1
  curl.exe -sSI "https://$hostName/"
}
```

Use ordinary TLS certificate validation. Verify www returns a permanent redirect to the apex and path/query survive. To roll back restore only the affected assignment, redirect, approved origin settings and any edited records from the snapshot. See ROLLBACK.md.
