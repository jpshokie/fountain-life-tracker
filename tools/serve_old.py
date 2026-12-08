import http.server, os, json, mimetypes, sys
ROOT="/workspace/replit-supplement-tracker"
class H(http.server.BaseHTTPRequestHandler):
    def log_message(self,*a): pass
    def do_GET(self):
        p=self.path.split('?')[0]
        if p.startswith('/api/fountain-life-logs'):
            b=open(ROOT+'/api/fountain-life-logs.json','rb').read()
            self.send_response(200);self.send_header('Content-Type','application/json');self.end_headers();self.wfile.write(b);return
        if p.startswith('/api/'):
            self.send_response(200);self.send_header('Content-Type','application/json');self.end_headers();self.wfile.write(b'{}');return
        rel=p.replace('/fountain-life-tracker','',1).lstrip('/')
        f=os.path.join(ROOT,rel)
        if not rel or not os.path.isfile(f): f=ROOT+'/index.html'
        b=open(f,'rb').read()
        self.send_response(200);self.send_header('Content-Type',mimetypes.guess_type(f)[0] or 'text/html');self.end_headers();self.wfile.write(b)
    do_POST=do_PUT=do_DELETE=lambda s:(s.send_response(200),s.send_header('Content-Type','application/json'),s.end_headers(),s.wfile.write(b'{}'))
http.server.ThreadingHTTPServer(('127.0.0.1',8801),H).serve_forever()
