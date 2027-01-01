# The plain `python3 -m http.server`, but with room for more than 5 waiting requests: the game asks for about 15 files at once and some were being dropped.
import runpy, socketserver
socketserver.TCPServer.request_queue_size = 128
runpy.run_module('http.server', run_name='__main__')
