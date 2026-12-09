# A signup answers the same for every address

Status: accepted by the owner on 2026-12-09, while picking up `TASK-2.7`.

The signup used to refuse an address that was already on the list, with a validation error. That answer told anyone who typed an address whether its owner reads the newsletter, and it kept someone who unsubscribed from ever coming back.

## The rule

`POST /api/newsletter/subscribe` answers `202` with the same sentence for every valid address. What happens behind it depends on the address, and only its owner sees the difference, in their inbox:

- new: a subscriber is made and a confirmation mail is sent;
- waiting for confirmation: a new confirmation link replaces the old one and is sent;
- unsubscribed: a new confirmation link is sent; the address stays unsubscribed until it is confirmed;
- confirmed and active: nothing is sent.

A confirmation mail goes to the same address at most once per 10 minutes, so the form cannot be used to flood someone's inbox. The limit per IP address stays.

An invalid address still gets a `422`: that says something about what was typed, not about who is on the list.

## Why not the alternatives

- **Keep the refusal**: it leaks who subscribes and blocks a rejoin.
- **Tell a confirmed address "you are already subscribed" by mail**: more mail for the reader for no gain; leave it out until someone asks.
