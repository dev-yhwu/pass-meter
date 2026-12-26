# pass-meter

How strong is that password? A tiny offline strength checker that runs
entirely in your browser — the password you type never leaves the page,
nothing is sent to a server and nothing is stored.

It estimates entropy in bits from length and character pool, then applies
penalties for the patterns attackers try first:

- passwords on common-password lists (including a few Nepal-flavoured ones)
- keyboard and alphabet sequences (`qwerty`, `abcd`, `4321`)
- heavy character repetition (`aaaaaaaaaaaa`)
- a year stuck on the end (`Sunshine2024`)

From the bits it gives a label (Very weak → Very strong), a rough
offline crack-time estimate (~10 billion guesses/sec), and concrete tips.

## Run it

No build step, no dependencies. Open `index.html` in a browser, or serve
the folder:

```sh
python3 -m http.server
# then visit http://localhost:8000
```

## Test it

The scoring core (`meter-core.js`) is plain JavaScript with no DOM
dependencies, tested with Node's built-in runner:

```sh
node --test
```

## Honest limits

Entropy formulas are estimates, not measurements. A password can score
well here and still be weak if it's built from your name, your birthday,
or anything an attacker who knows you would try. Length and uniqueness
per account matter more than any single score — a password manager plus
a long passphrase beats clever substitutions every time.

## License

MIT — see [LICENSE](LICENSE).
