# LowTideMC Community

A welcoming community hub for LowTideMC players: questions, build showcases,
event ideas and suggestions.

- [Join the community discussions](https://github.com/LowTide-Studios/LowTideMC-Community/discussions)
- [Report a website issue](https://github.com/LowTide-Studios/LowTideMC-Community/issues)

The static site in `docs/` is ready for GitHub Pages review. It does not host
or change the Minecraft server, and the public website can be visited without a
GitHub account. A GitHub account is required to post in Discussions.

## Website development

No dependencies or build step are required.

```sh
node --test
python -m http.server 8080 --directory docs
```

Open http://localhost:8080 to preview the site. Pages hosting is a separate
deployment setting: review the site first, then publish the `docs/` directory
from the intended branch through GitHub Pages.

## Server status and connection details

The website starts with status **Not verified** and no server address. It will
not guess availability, IP, player count, game version, ranks, or rewards.
Once the owner verifies the public connection details, edit
`docs/server-status.js` with the public address, checked timestamp, edition and
version, and set availability to `online`, `offline`, or `unknown`. The
website displays manually verified information as a snapshot, and marks it
stale after 24 hours. It does not ping the server, reveal private settings, or
place payments. Do not include private credentials, host-management URLs or
non-public server information in this file.

A page update must be reviewed and tested before deployment.
