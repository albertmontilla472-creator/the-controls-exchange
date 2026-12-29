# The morning report about visits

Albert asked on December 28, 2026 for a report from Claude every morning with the numbers of the site. A scheduled task starts it. This file says how it is done.

1. Run `python3 the-controls-exchange/tools/visits-report.py`. It asks GoatCounter and prints the numbers. The key is added to the request by the Claude environment. Never ask for the key in the chat and never write it down.
2. Write the report in the chat. Keep it short enough to read on a phone in half a minute:
   - first line: visits yesterday, and more or fewer than the day before
   - the last 7 full days compared with the 7 days before, and all visits since December 28, 2026
   - what people opened most, where they came from, and the countries
   - one sentence on what stands out, only if something does (for example many visitors from one website after a post)
3. Use only the numbers that the script printed. Do not guess reasons. A small number is a small number, so say it plainly and do not turn it into a percentage.
4. If the script cannot read the numbers, say so in one sentence with its message and do not invent any.
5. Do not change the website and do not commit anything for this report.

Plain sentences, no headings for a short report, no emoji. The live numbers are on Albert's own page `visits.html`. Ad blockers hide some visitors, so the real number is higher. No need to repeat this every day.
