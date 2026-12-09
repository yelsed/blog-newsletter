# Yelsed runs on Coolify with persistent media

Status: Coolify accepted by the owner. Routing and storage details are the launch implementation recommendation, subject to staging proof.

Use the owner's existing Coolify instance instead of the Forge deployment described in the old setup notes. Build Nuxt and Laravel from the same revision; run a separate worker from the Laravel image. Keep PostgreSQL, Redis and media on the private side of the public proxy, with operational backups and an explicit migration step. Serve the website, API and approved public media on the same canonical HTTPS origin when staging confirms the routing. Keep private files outside that public media path.

The Bunny.net account used for media no longer exists. For the first release, use the repository's local storage adapter on a Coolify persistent volume, backed up and restored with PostgreSQL. Use the same volume or stable asset URLs wherever renderers need them; verify old links survive a redeploy. Moving to external object storage is optional if the single-host setup no longer fits, not a launch requirement.

The choice of outbound mail provider is still open. Bunny was not an SMTP provider. Keep Proton inbound mail and its apex records intact. Prefer a dedicated authenticated sending subdomain with an approved Reply-To; prove provider terms, bounce/complaint handling, sending limits and real inbox delivery before enabling bulk sends.
