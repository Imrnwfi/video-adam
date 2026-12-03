"""List a public Google Drive folder recursively.
Usage: python3 -I list_drive.py <FOLDER_ID>
Prints: <indent><name> <url>  (file id is in /file/d/<ID>/)
"""
import re, html, sys, subprocess

def ls(fid, ind=""):
    s = subprocess.run(["curl", "-sSL", f"https://drive.google.com/embeddedfolderview?id={fid}"],
                       capture_output=True, text=True).stdout
    for m in re.finditer(r'href="(https://drive.google.com/[^"]+)".*?flip-entry-title">(.*?)</div>', s, re.S):
        url, name = m.group(1), html.unescape(m.group(2))
        print(ind + name, url)
        f = re.search(r'/folders/([A-Za-z0-9_-]+)', url)
        if f:
            ls(f.group(1), ind + "  ")

ls(sys.argv[1])
