# How to Connect This Folder to Your GitHub (Step-by-Step)

Follow these steps **in order**. Do one step, then the next.

---

## Step 0: Install Git (if you don’t have it)

1. Open a web browser and go to: **https://git-scm.com/download/win**
2. Click the big **“Click here to download”** button.
3. Run the downloaded file (e.g. `Git-2.43.0-64-bit.exe`).
4. Click **Next** through the installer. You can leave all options as default.
5. When it’s done, **close Cursor completely** and open it again (so it finds Git).

**How to check if Git is installed:**  
Open Cursor’s terminal (see Step 1) and type `git --version` and press Enter.  
If you see something like `git version 2.43.0`, you’re good.  
If you see “not recognized,” Git isn’t installed or you need to restart Cursor.

---

## Step 1: Open the Terminal in Cursor

1. In Cursor, look at the top menu.
2. Click **Terminal** → **New Terminal** (or press **Ctrl + `**).
3. A panel will open at the bottom with a blinking cursor. That’s the terminal.

---

## Step 2: Go to Your Project Folder

Copy this **entire line** (Ctrl+C), paste it into the terminal (right-click or Ctrl+V), then press **Enter**:

```
cd "c:\Cursor Projects\BookmarkTabGroups"
```

You should see the path change in the terminal. If you get an error, make sure the path matches where your project really is.

---

## Step 3: Turn This Folder Into a Git Project

Copy this line, paste into the terminal, press **Enter**:

```
git init
```

You should see: `Initialized empty Git repository...`  
That’s good. If you see “git is not recognized,” go back to Step 0.

---

## Step 4: Tell Git Where Your GitHub Repo Is

Copy this line, paste into the terminal, press **Enter**:

```
git remote add origin https://github.com/brperry/bookmarktabgroups.git
```

You shouldn’t see any message—that’s normal.  
If you see “remote origin already exists,” you can skip this step.

---

## Step 5: Add All Your Files

Copy this line, paste, press **Enter**:

```
git add .
```

Again, no message usually means it worked.

---

## Step 6: Save a “Snapshot” (Commit)

Copy this line, paste, press **Enter**:

```
git commit -m "Initial commit"
```

You should see something like “X files changed” and “insertions.”  
If it says “nothing to commit,” that’s okay—it might mean everything was already committed.

---

## Step 7: Use the Branch Name “main”

Copy this line, paste, press **Enter**:

```
git branch -M main
```

No message is normal.

---

## Step 8: Push to GitHub (Upload Your Code)

Copy this line, paste, press **Enter**:

```
git push -u origin main
```

**Here’s where you might be asked to sign in:**

- **If a browser window opens:** Sign in to GitHub in the browser. When it says “Success,” go back to Cursor.
- **If it asks for “Username”:** Type your GitHub username (e.g. `brperry`) and press Enter.
- **If it asks for “Password”:**  
  GitHub no longer accepts your normal password here. You need a **Personal Access Token**:
  1. In a browser, go to: **https://github.com/settings/tokens**
  2. Click **“Generate new token”** → **“Generate new token (classic)”**
  3. Give it a name like “Cursor” and check the box for **repo**
  4. Click **Generate token**
  5. **Copy the token** (it looks like `ghp_xxxx...`) and **paste it** where the terminal asks for “Password” (you won’t see it as you type—that’s normal)
  6. Press Enter

After it finishes, you should see something like “Branch 'main' set up to track 'origin/main'” and a list of files being written.  
That means **you’re done.** Your folder is now connected to https://github.com/brperry/bookmarktabgroups and your code is on GitHub.

---

## If Something Goes Wrong

| What you see | What to do |
|--------------|------------|
| `git is not recognized` | Install Git (Step 0) and restart Cursor. |
| `remote origin already exists` | Skip Step 4. Continue from Step 5. |
| `failed to push` / `rejected` | The GitHub repo might already have a LICENSE. Try: `git pull origin main --allow-unrelated-histories` then `git push -u origin main` again. |
| Pop-up asking to sign in | Use it. Sign in with your GitHub account (or create one at github.com). |
| “Permission denied” or “Authentication failed” | Use a Personal Access Token as the “password” (see Step 8). |

---

## Quick Copy-Paste (All Commands in Order)

If you’re comfortable and just want every command in one block (run these one at a time in the project folder):

```
cd "c:\Cursor Projects\BookmarkTabGroups"
git init
git remote add origin https://github.com/brperry/bookmarktabgroups.git
git add .
git commit -m "Initial commit"
git branch -M main
git push -u origin main
```

When `git push` runs, sign in or use a token when asked. That’s it.
