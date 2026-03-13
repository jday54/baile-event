# Decap CMS Setup

1. **GitHub**: Push the site to GitHub:
   - First time: Run `./bin/gh auth login` (or `gh auth login` if installed via brew) and follow the prompts
   - Then run `./push-to-github.sh` to create the repo and push
   - Or manually: create a repo at github.com/new, then `git remote add origin https://github.com/USER/baile-event.git` and `git push -u origin main`

2. **Netlify**: Deploy the site on Netlify with the GitHub repo connected.

3. **Config**: Edit `config.yml` and replace `owner/repo-name` with your actual GitHub org/repo (e.g. `myorg/baile-event`).

4. **Access**: Visit `https://your-site.com/admin` to log in with GitHub and edit content.

5. **Poster**: Ensure the Next Event poster image exists. If using `feb28_event.png`, place it in the site root. CMS uploads go to `static/uploads/`.
