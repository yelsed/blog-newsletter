# By hand

What a person does, because a script on a development machine cannot do it or cannot be trusted with it.

## The performance score

The homepage has to score at least 90 for performance in Lighthouse on the mobile preset. `check.sh` does not hold that number: the score follows the processor and the graphics chip of the machine that measures. On the development machine, which draws the field without a graphics chip, the same build scores about 70, with the still field as well as the live one. `check.sh` holds what comes out the same everywhere: accessibility 100, the bytes and requests the page sends, and no layout shift (`frontend/scripts/lighthouse-budget.mjs`).

The score itself is measured where the machine is always the same:

1. Deploy the build to an address the internet can reach (staging).
2. Open [PageSpeed Insights](https://pagespeed.web.dev/), give it that address, and read the mobile result. It runs Lighthouse on Google's machines.
3. Performance at least 90 and accessibility 100: note the date and the scores in the phase checklist.
4. Under 90: the report names what took the time. Bring that back as a task before launch.

On your own phone, `?veld=meten` shows the time a frame takes, and `?veld=stil` the page with the still field. Those two decide whether small screens get the live field.
