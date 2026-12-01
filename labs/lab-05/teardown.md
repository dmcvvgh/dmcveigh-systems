# Lab 5, Part B: Teardown of a Large Website

| Question | Your answer |
|---|---|
| Site and page | klm.com |
| How many requests did the page make? | 509 requests |
| How much data was transferred, and how long until it finished loading? | 8.8 MB, about 15 to 20 seconds for everything to be delivered |
| How many requests went to a domain other than the site's own? Name three of those domains and guess what each does. | **Count:** TODO (see note below). **Domains:** `eu-personalize-edge.contentstack.com/user-attributes`, `www.gstatic.com/recaptcha/api2/logo_48.png`, `a4268742351.cdn.optimizely.com/client_storage/a4268742351.html`. **My guess:** these each do similar things to store information. The first might store data, the second might store an image, and the third might be a way to optimize performance. |
| Filter by Fetch/XHR. Click one request that returns JSON. What URL did it call, what status code came back, and what is in the response? | **URL:** `https://www.klm.com/gHtydIVfeQdnQ5wcw7762Chr6gc/3Nu9rtLGVcVcJmYrXE/EEchPA/KWtuNm/lWIyY`. **Status:** 200 OK. **Response:** `{"status":"OK","handler":"BF","dynamicConfig":{"state":"enabled"}}` |
| Do something on the page. Which new request appeared? What method was it? | **Method:** POST. **Request URL:** `https://bf96313tpg.bf.dynatrace.com/bf?...` (long query string shortened). **What I did on the page:** opened the calendar and selected a date on the book flight page. |
| Application tab: what is stored in cookies and in localStorage? (Key names only.) | The primary cookies that got saved was information about my last login when I searched for flights before. |
| Based on what you saw, which work happens in the browser and which on the server? | I'm guessing anything that is POST is on the browser and GET goes through the server. |

## What surprised me

There are so many more things that happen on a website behind the scenes than I thought. I have always been careful about tabs and applications that use too much RAM, but it's amazing to see how many requests and how much memory these websites really use.
