"""A pretend second phone for the automatic check: opens the page behind the code, joins over a web socket, picks the monster and wanders.   friend.py <address>"""
import base64, json, os, random, re, socket, struct, sys, time, urllib.request
url = sys.argv[1]; host = re.match(r"http://([^:/]+)", url).group(1)
page = urllib.request.urlopen(url, timeout=20).read().decode(); port, code = re.search(r'PORT = "(\d+)", CODE = "(\w+)"', page).groups(); print("page", len(page), "bytes, port", port, flush=True)
try: urllib.request.urlopen(url[:-4] + "ZZZZ", timeout=20); print("FAIL a wrong code opened the page")
except urllib.error.HTTPError as e: print("a wrong code is answered with", e.code)
def join(code):
    s = socket.create_connection((host, int(port)), 20); key = base64.b64encode(os.urandom(16)).decode()
    s.sendall(f"GET / HTTP/1.1\r\nHost: {host}:{port}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\nSec-WebSocket-Protocol: {code}\r\n\r\n".encode())
    s.settimeout(20); head = b""
    while b"\r\n\r\n" not in head:
        got = s.recv(1024)
        if not got: break
        head += got
    return s, head
_, no = join("ZZZZ"); print("wrong code:", no.split(b"\r\n")[0])
s, head = join(code); print("joined:", head.split(b"\r\n")[0], flush=True)
def say(m):
    d = json.dumps(m).encode(); mask = os.urandom(4); s.sendall(bytes([0x81, 0x80 | len(d)]) + mask + bytes(b ^ mask[i % 4] for i, b in enumerate(d)))
time.sleep(4); told = s.recv(8192); print("told", told[-300:]); names = re.search(rb'"names":\{"shepherd":"[^"]*","(\w+)"', told); say({"role": names.group(1).decode() if names else "siren"}); s.settimeout(0.05); end = time.time() + 400; t = 0
while time.time() < end:
    if t % 6 == 0: a = random.choice([(1, 0), (-1, 0), (0, 1), (0, -1)]); say({"x": a[0], "y": a[1], "a": t % 12 == 0})
    t += 1
    try:
        got = s.recv(4096)
        if not got: print("closed"); break
        if got != told: told = got; print("told", got[-140:], flush=True)
    except (TimeoutError, socket.timeout): pass
    except OSError: print("closed"); break
    time.sleep(0.15)
