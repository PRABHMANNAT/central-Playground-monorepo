# Domain setup and controlled cutover

GoDaddy's DNS tab for tryplayground.net identifies **Vercel** as DNS provider. The active nameservers reported by Vercel are ns1.vercel-dns.com and ns2.vercel-dns.com. At GoDaddy open Domain Portfolio â†’ tryplayground.net â†’ DNS â†’ DNS Records to confirm delegation. **There are zero GoDaddy records to add with this delegation.** Keep the existing nameservers, registration and renewal settings.

All five hostnames already resolve to Vercel. The domain-config API reported misconfigured=false for each, while a fresh HTTPS request returned 404 DEPLOYMENT_NOT_FOUND for all five. Routing a production hostname to an existing project can therefore make it live immediately. DNS resolution alone does not prove that an application is assigned or healthy.

| Owner-relative name | Intended assignment | Vercel-issued DNS guidance if external DNS is ever required |
| --- | --- | --- |
| @ | playgrounds-tester-landing-website | A 216.150.1.1 and A 216.150.16.1 |
| www | Same landing project, permanent 308 redirect to https://tryplayground.net | CNAME 5cf0c2db0e24a5f6.vercel-dns-016.com. |
| app | market-research | CNAME 02682207c9bde711.vercel-dns-017.com. |
| meet | playground-meet | CNAME 60b52bfd280ecf7e.vercel-dns-017.com. |
| crm | crmsystem | CNAME 0b3b70c442e05ebb.vercel-dns-017.com. |

These are provider recommendations recorded on 7 December 2026. With Vercel-managed DNS and working resolution, check project assignment first. Keep the project's default vercel.app URLs. Obtain any ownership TXT challenge directly from the target project's Domains screen and copy its exact name and value to Vercel DNS. No ownership challenge was established during inventory.

## Operator sequence

1. Confirm the four project IDs and current successful production deployments in DEPLOYMENT.md. The newly linked landing project serves its default Vercel address. Its hosted workspace database, intake/email and scheduled-job settings require owner-authorised configuration and feature verification before cutover.
2. In the authoritative Vercel Domains dashboard capture the existing zone and aliases privately. Preserve MX, SPF, DKIM, DMARC, CAA, unrelated CNAME and TXT verification entries, TTLs and redirect settings. Check each intended hostname for an existing assignment. Stop if a transfer or reassignment is offered.
3. Complete the app checks, provider callback registrations and isolated session/role tests from ENVIRONMENT.md. Obtain explicit cutover approval for the host and environment changes. In that existing project's Settings â†’ Domains â†’ Add Domain, enter the hostname and select Production. For www use the landing project and Redirect to tryplayground.net, status 308. Check that Vercel reports Valid Configuration, ownership verification and certificate issuance. Bringing CRM live requires the internal-access checks in DEPLOYMENT.md.
4. Verify DNS, TLS, the intended response and actual application identity. Exercise a signed-in and signed-out journey using test users. For Meet check a two-person call, calendar invitation and callback. Capture the production deployment ID and the time of the verification.
5. Only if authoritative DNS later changes to GoDaddy, use Portfolio â†’ domain â†’ DNS â†’ Add New Record. Enter the type, relative name and freshly confirmed **project-specific** value. Edit only a conflicting record for that exact service after recording its prior value and TTL. Do not add these optional external records now.

```powershell
Resolve-DnsName tryplayground.net -Type NS
foreach ($hostName in 'tryplayground.net','www.tryplayground.net','app.tryplayground.net','meet.tryplayground.net','crm.tryplayground.net') {
  Resolve-DnsName $hostName -Type A -Server ns1.vercel-dns.com
  Resolve-DnsName $hostName -Type A -Server 1.1.1.1
  curl.exe -sSI "https://$hostName/"
}
```

Use ordinary TLS certificate validation. Verify www returns a permanent redirect to the apex and path/query survive. To roll back restore only the affected assignment, redirect, approved origin settings and any edited records from the snapshot. See ROLLBACK.md.
