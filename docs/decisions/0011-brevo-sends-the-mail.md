# Brevo sends the mail

Status: made on 2026-12-24 after the owner asked for the cheapest option, for the owner's review.

- **Brevo over SMTP.** Free up to 300 mails a day, and the owner already has an account for Fuyf.
- **Nothing in the code knows Brevo.** The provider is six settings (`MAIL_*`), so moving is a matter of changing those and the DNS records.
- **Sending from a subdomain**, such as `brief.yelsed.nl`, with replies to `desley@yelsed.nl`. The mail of `yelsed.nl` itself stays with Proton, and its records stay as they are.

## Compared

- **Bunny**: held the pictures before; no mail service of theirs was found.
- **Amazon SES**: about $0.10 per 1,000 mails, the cheapest above the free limit, but it needs an AWS account and more upkeep.
- **Postmark and Resend**: a new account, and paid sooner.

## The limit

Above 300 readers a letter does not go out in one day on the free plan. The mails that Brevo refuses show as "Refused" in the admin and can be sent again the next day. By then a paid plan or SES is the better answer.
