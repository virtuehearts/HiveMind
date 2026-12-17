// Only host-rendered allowlisted template source is sent here. No arbitrary model code.
self.onmessage=async ({data})=>{
 try{
  importScripts('https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js');
  const py=await loadPyodide({indexURL:'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/'});
  py.globals.set('_source',data.code);
  const stdout=await py.runPythonAsync('import io, contextlib\n_buffer = io.StringIO()\nwith contextlib.redirect_stdout(_buffer):\n    exec(compile(_source, "main.py", "exec"), {"__builtins__": {"print": print, "range": range, "sum": sum}})\n_buffer.getvalue()');
  postMessage({ok:true,stdout});
 }catch(e){postMessage({ok:false,error:String(e.message||e)});}
};