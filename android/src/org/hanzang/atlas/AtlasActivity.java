package org.hanzang.atlas;

import android.app.*;
import android.os.*;
import android.net.Uri;
import android.content.*;
import android.content.res.*;
import android.view.*;
import android.widget.*;
import android.webkit.*;
import android.graphics.Color;
import android.graphics.Bitmap;
import android.graphics.Insets;
import android.window.OnBackInvokedDispatcher;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.*;
import java.util.regex.Pattern;
import org.json.*;

@SuppressWarnings("deprecation")
public final class AtlasActivity extends Activity {
    private static final String HOST="appassets.androidplatform.net";
    private static final String ORIGIN="https://"+HOST;
    private static final String START=ORIGIN+"/index.html";
    private static final int SAVE=7001, READ=7002;
    private static final Pattern PATH=Pattern.compile("/(?:index\\.html|atlas\\.(?:css|js)|(?:fflate|lamejs)\\.js|font/[0-9]{1,2}\\.woff2|data/[A-Za-z0-9_]{1,50}\\.gz)");
    private final ExecutorService io=Executors.newSingleThreadExecutor();
    private final Handler handler=new Handler(Looper.getMainLooper());
    private FrameLayout root;
    private WebView page;
    private WebMessagePort conn;
    private String pendingShortcut="";
    private volatile boolean gone;
    private boolean ready, opening, saving;
    private volatile int operation;
    private OutputStream writer;
    private int binaryKind;
    private long written;
    private Uri selected;
    private static final int INK=Color.rgb(18,51,65), PAPER=Color.rgb(247,246,240);
    @Override public void onCreate(Bundle saved){
        super.onCreate(saved);
        root=new FrameLayout(this);
        root.setBackgroundColor(PAPER);
        setContentView(root);
        if(Build.VERSION.SDK_INT>=30) layoutInsets();
        else {
            getWindow().setStatusBarColor(INK);
            getWindow().setNavigationBarColor(Build.VERSION.SDK_INT==26?INK:PAPER);
        }
        if(Build.VERSION.SDK_INT>=33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
          OnBackInvokedDispatcher.PRIORITY_DEFAULT,this::back);
        try {
            page=new WebView(this);
        }catch(RuntimeException|LinkageError noEngine){
            errorPanel("无法开启安卓网页组件","请启用或更新 Android System WebView，然后重新打开应用。");return;
        }
        root.addView(page,new FrameLayout.LayoutParams(-1,-1));
        page.setBackgroundColor(PAPER);
        // Older hardware-backed WebViews can leave black tiles after a table refresh.
        if(Build.VERSION.SDK_INT<=27)page.setLayerType(View.LAYER_TYPE_SOFTWARE,null);
        page.setOverScrollMode(View.OVER_SCROLL_IF_CONTENT_SCROLLS);
        page.setSaveEnabled(false);
        WebSettings s=page.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowContentAccess(false);
        s.setAllowFileAccess(false);
        s.setAllowFileAccessFromFileURLs(false);
        s.setAllowUniversalAccessFromFileURLs(false);
        s.setBlockNetworkLoads(true);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setGeolocationEnabled(false);
        s.setJavaScriptCanOpenWindowsAutomatically(false);
        s.setSupportMultipleWindows(false);
        s.setCacheMode(WebSettings.LOAD_NO_CACHE);
        s.setSupportZoom(true);
        s.setBuiltInZoomControls(true);
        s.setDisplayZoomControls(false);
        s.setDefaultTextEncodingName("utf-8");
        if(Build.VERSION.SDK_INT>=29)s.setForceDark(WebSettings.FORCE_DARK_OFF);
        page.setWebChromeClient(new WebChromeClient());
        page.setWebViewClient(new LocalClient());
        String fragment=saved==null?null:saved.getString("route");
        if(fragment==null || fragment.length()>5000 || !fragment.startsWith("#"))fragment="";
        String action=saved==null?shortcut(getIntent()):"";
        if(!action.isEmpty()&&!"fav".equals(action))
            fragment="#t="+action+"&q=%E6%B0%B4";
        if("fav".equals(action))pendingShortcut=action;
        page.loadUrl(START+fragment);
    }
    private void layoutInsets(){
        Window w=getWindow();
        w.setDecorFitsSystemWindows(false);
        w.setNavigationBarContrastEnforced(false);
        w.setNavigationBarColor(Color.TRANSPARENT);
        w.setStatusBarColor(Color.TRANSPARENT);
        w.setStatusBarContrastEnforced(false);
        WindowInsetsController bar=w.getInsetsController();
        if(bar!=null)bar.setSystemBarsAppearance(WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS,
          WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS|WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS);
        final View strip=new View(this);
        strip.setBackgroundColor(INK);
        root.addView(strip,new FrameLayout.LayoutParams(-1,0,Gravity.TOP));
        root.setOnApplyWindowInsetsListener((v,in)->{
            Insets i=in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
            FrameLayout.LayoutParams a=(FrameLayout.LayoutParams)strip.getLayoutParams();
            if(a.height!=i.top){a.height=i.top;strip.setLayoutParams(a);}
            for(int n=0;n<root.getChildCount();n++){
                View c=root.getChildAt(n);if(c==strip)continue;
                FrameLayout.LayoutParams l=(FrameLayout.LayoutParams)c.getLayoutParams();
                if(l.topMargin!=i.top||l.leftMargin!=i.left||l.rightMargin!=i.right||l.bottomMargin!=i.bottom){
                    l.setMargins(i.left,i.top,i.right,i.bottom);
                    c.setLayoutParams(l);
                }
            }
            return WindowInsets.CONSUMED;
        });
        root.requestApplyInsets();
    }
    void errorPanel(String title,String explanation){
        LinearLayout box=new LinearLayout(this);box.setOrientation(LinearLayout.VERTICAL);
        box.setGravity(Gravity.CENTER);int dp=(int)getResources().getDisplayMetrics().density;
        box.setPadding(dp*24,dp*36,dp*24,dp*36);
        TextView txt=new TextView(this);txt.setTextColor(INK);txt.setTextSize(18);txt.setText(title+"\n\n"+explanation);
        box.addView(txt);
        Button b=new Button(this);b.setText("重新打开");b.setOnClickListener(v->recreate());box.addView(b);
        root.addView(box,new FrameLayout.LayoutParams(-1,-1));root.requestApplyInsets();
    }
    private String shortcut(Intent i){
        String a=i==null?null:i.getAction();
        if("org.hanzang.atlas.OPEN_OC".equals(a))return "oc";
        if("org.hanzang.atlas.OPEN_CMP".equals(a))return "cmp";
        if("org.hanzang.atlas.OPEN_DIC".equals(a))return "dic";
        if("org.hanzang.atlas.OPEN_FAV".equals(a))return "fav";
        return "";
    }
    @Override public void onNewIntent(Intent i){
        super.onNewIntent(i);
        String what=shortcut(i);if(what.isEmpty())return;
        if(ready)send("shortcut",what);else pendingShortcut=what;
    }
    @Override public void onSaveInstanceState(Bundle out){
        if(page!=null){
            String u=page.getUrl();
            if(u!=null&&u.startsWith(START+"#"))out.putString("route",u.substring(START.length()));
        }
        super.onSaveInstanceState(out);
    }
    private boolean sameOrigin(Uri u){
        return u!=null&&"https".equals(u.getScheme())&&HOST.equals(u.getEncodedAuthority());
    }
    private boolean indexUrl(String url){
        return url!=null&&(url.equals(START)||url.startsWith(START+"#"));
    }
    private final class LocalClient extends WebViewClient{
        @Override public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){
            Uri u=r.getUrl();
            if(r.isForMainFrame()&&indexUrl(u.toString()))return false;
            if(r.isForMainFrame()&&r.hasGesture()&&!sameOrigin(u))openLink(u);
            return true;
        }
        @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
            Uri u=r.getUrl();String path=u.getEncodedPath();
            if(!"GET".equals(r.getMethod())||!sameOrigin(u)||u.getEncodedQuery()!=null||
               path==null||!PATH.matcher(path).matches()||r.isForMainFrame()&&!"/index.html".equals(path))return denied();
            String mime=path.endsWith(".css")?"text/css":path.endsWith(".js")?"application/javascript":
              path.endsWith(".html")?"text/html":path.endsWith(".woff2")?"font/woff2":"application/octet-stream";
            try{
                InputStream stream=getAssets().open(path.substring(1),AssetManager.ACCESS_STREAMING);
                Map<String,String> h=new HashMap<>();
                h.put("X-Content-Type-Options","nosniff");h.put("Cache-Control","no-store");
                h.put("Referrer-Policy","no-referrer");h.put("Cross-Origin-Resource-Policy","same-origin");
                return new WebResourceResponse(mime,mime.startsWith("text/")||path.endsWith(".js")?"UTF-8":null,200,"OK",h,stream);
            }catch(IOException missing){return denied();}
        }
        private WebResourceResponse denied(){
            return new WebResourceResponse("text/plain","UTF-8",404,"Not Found",Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));
        }
        @Override public void onPageStarted(WebView v,String u,Bitmap ico){ready=false;}
        @Override public void onPageFinished(WebView w,String u){
            if(!indexUrl(u)||!indexUrl(w.getUrl())||gone||conn!=null)return;
            WebMessagePort[] ports=w.createWebMessageChannel();
            conn=ports[0];
            conn.setWebMessageCallback(new WebMessagePort.WebMessageCallback(){
                @Override public void onMessage(WebMessagePort port,WebMessage msg){
                    if(port!=conn||gone||page==null||!indexUrl(page.getUrl()))return;
                    receive(msg.getData());
                }
            },handler);
            w.postWebMessage(new WebMessage("atlas.channel",new WebMessagePort[]{ports[1]}),Uri.parse(ORIGIN));
        }
        @Override public void onReceivedError(WebView v,WebResourceRequest req,WebResourceError err){
            if(req.isForMainFrame()&&!gone){ready=false;root.removeView(v);errorPanel("未能打开本地资料","请重新开启应用。如果仍然失败，请检查 Android System WebView 是否已启用。");}
        }
        @Override public boolean onRenderProcessGone(WebView w,RenderProcessGoneDetail d){
            ready=false;root.removeView(w);w.destroy();page=null;
            if(!gone)errorPanel("页面已被系统回收","请重新打开资料。已保存的收藏仍保留在本机。");return true;
        }
    }
    private void openLink(Uri u){
        if(u==null||u.getHost()==null||u.getUserInfo()!=null||u.toString().length()>4096||sameOrigin(u)||
           !("https".equals(u.getScheme())||"http".equals(u.getScheme())))return;
        try{
            Intent i=new Intent(Intent.ACTION_VIEW,u).addCategory(Intent.CATEGORY_BROWSABLE);
            startActivity(i);
        }catch(ActivityNotFoundException|SecurityException unavailable){
            toast("没有可打开该链接的浏览器");
        }
    }
    private void toast(String text){if(!gone)Toast.makeText(this,text,Toast.LENGTH_SHORT).show();}
    private void send(String kind,String data){
        if(gone||conn==null)return;
        try{conn.postMessage(new WebMessage(new JSONObject().put("kind",kind).put("data",data).toString()));}
        catch(JSONException|IllegalStateException ignored){}
    }
    private void receive(String raw){
        if(raw==null||raw.length()>190000)return;
        try{
            JSONObject o=new JSONObject(raw);String k=o.getString("kind"),d=o.optString("data","");
            switch(k){
                case "ready":
                    ready=true;
                    if(!pendingShortcut.isEmpty()){send("shortcut",pendingShortcut);pendingShortcut="";}
                    break;
                case "open":
                    if(hasWindowFocus())openLink(Uri.parse(d));
                    break;
                case "copy":
                    if(hasWindowFocus()&&!d.isEmpty()&&d.length()<=30000){
                        ((ClipboardManager)getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("汉藏对照",d));
                        if(Build.VERSION.SDK_INT<33)toast("已复制");
                    }
                    break;
                case "save":chooseSave(d);break;
                case "data":writeBlock(d,false);break;
                case "finish":writeBlock("",true);break;
                case "abort":if(saving)cancelSave("导出已取消");break;
                case "import":chooseRead();break;
            }
        }catch(JSONException|IllegalArgumentException bad){send("error","请求格式不正确");}
    }
    private void chooseSave(String fn){
        if(opening||saving||!hasWindowFocus()){send("error","请等待当前操作完成");return;}
        String mime=fn.endsWith(".csv")?"text/csv":fn.endsWith(".json")?"application/json":fn.endsWith(".mp3")?"audio/mpeg":fn.endsWith(".png")?"image/png":null;
        if(mime==null||fn.length()>150||fn.contains("/")||fn.contains("\\")||fn.indexOf(0)>=0){send("error","文件名不正确");return;}
        Intent i=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(mime);
        i.putExtra(Intent.EXTRA_TITLE,fn);
        try{binaryKind="audio/mpeg".equals(mime)?1:"image/png".equals(mime)?2:0;saving=true;operation++;startActivityForResult(i,SAVE);}
        catch(ActivityNotFoundException|SecurityException e){saving=false;send("error","设备缺少可用的文件选择器");}
    }
    private void chooseRead(){
        if(saving||opening||!hasWindowFocus()){send("error","请等待当前操作完成");return;}
        Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
        i.putExtra(Intent.EXTRA_MIME_TYPES,new String[]{"application/json","text/plain","application/octet-stream","text/json"});
        try{opening=true;startActivityForResult(i,READ);}
        catch(ActivityNotFoundException|SecurityException e){opening=false;send("error","设备缺少可用的文件选择器");}
    }
    @Override protected void onActivityResult(int request,int result,Intent data){
        super.onActivityResult(request,result,data);
        if(!((request==READ&&opening)||(request==SAVE&&saving)))return;
        final Uri uri=result==RESULT_OK&&data!=null?data.getData():null;
        if(uri==null||!"content".equals(uri.getScheme())){
            saving=opening=false;send("cancel","");return;
        }
        if(request==READ){io.execute(()->readBackup(uri));return;}
        selected=uri;
        final int token=operation;
        io.execute(()->{
            try{
                if(gone||operation!=token)return;
                OutputStream stream=getContentResolver().openOutputStream(uri,"wt");
                if(stream==null)throw new IOException();
                writer=new BufferedOutputStream(stream,128*1024);
                written=0L;
                acknowledge(token,"next","");
            }catch(IOException|RuntimeException ex){acknowledge(token,"error","文件无法写入，请换一个保存位置");}
        });
    }
    private void readBackup(Uri uri){
        try(InputStream in=getContentResolver().openInputStream(uri)){
            if(in==null)throw new IOException();
            ByteArrayOutputStream out=new ByteArrayOutputStream();
            byte[] buf=new byte[16384];int got;
            while((got=in.read(buf))!=-1){
                if(out.size()+got>16*1024*1024)throw new IOException();
                out.write(buf,0,got);
            }
            String json=new String(out.toByteArray(),StandardCharsets.UTF_8);
            if(json.startsWith("\uFEFF"))json=json.substring(1);
            JSONObject file=new JSONObject(json);
            if(!"汉藏语言对照大全".equals(file.optString("app"))||file.optJSONArray("items")==null)throw new JSONException("format");
            String content=json;
            handler.post(()->{
                if(gone)return;
                for(int start=0;start<content.length();){
                    int end=Math.min(start+32768,content.length());
                    if(end<content.length()&&Character.isHighSurrogate(content.charAt(end-1)))end--;
                    send("part",content.substring(start,end));start=end;
                }
                opening=false;send("imported","");
            });
        }catch(JSONException|IOException|RuntimeException ex){
            handler.post(()->{opening=false;send("error","请选择本程序导出的收藏 JSON 文件（不超过 2 MB）");});
        }
    }
    private void writeBlock(String s,boolean finish){
        final int binary=binaryKind;
        if(!saving||selected==null)return;
        final int token=operation;
        io.execute(()->{
            if(gone||token!=operation)return;
            try{
                if(writer==null)throw new IOException();
                if(finish){if(binary!=0 && written==0L)throw new IOException("empty export");writer.close();writer=null;acknowledge(token,"saved","");return;}
                byte[] b=binary!=0?android.util.Base64.decode(s,android.util.Base64.NO_WRAP):s.getBytes(StandardCharsets.UTF_8);
                if(binary==1){
                    if(b.length==0||b.length%288!=0)throw new IOException("MP3 length");
                    for(int p=0;p<b.length;p+=288)
                        if((b[p]&255)!=255||(b[p+1]&255)!=243||(b[p+2]&255)!=164||(b[p+3]&192)!=192)
                            throw new IOException("MP3 frame");
                }else if(binary==2&&written==0L&&(b.length<24||(b[0]&255)!=137||b[1]!=80||b[2]!=78||b[3]!=71||
                   b[4]!=13||b[5]!=10||b[6]!=26||b[7]!=10||b[12]!=73||b[13]!=72||b[14]!=68||b[15]!=82))
                    throw new IOException("PNG header");
                written+=b.length;
                if(binary!=1 && written>240L*1024*1024)throw new IOException();
                writer.write(b);
                acknowledge(token,"next","");
            }catch(IOException|RuntimeException ex){closeWriter();acknowledge(token,"error","未完整写入，请检查设备存储空间或更换目录");}
        });
    }
    private void closeWriter(){
        try{if(writer!=null)writer.close();}catch(IOException ignored){}finally{writer=null;}
    }
    private void acknowledge(int id,String kind,String text){
        handler.post(()->{
            if(gone||id!=operation)return;
            if(!"next".equals(kind)){selected=null;saving=false;operation++;}
            send(kind,text);
        });
    }
    private void cancelSave(String message){
        operation++;saving=false;selected=null;
        io.execute(this::closeWriter);send("cancel",message);
    }
    private void back(){
        if(page==null||!ready){finish();return;}
        page.evaluateJavascript("window.atlasBack?window.atlasBack():false",ret->{
            if(gone||page==null||"true".equals(ret))return;
            if(page.canGoBack())page.goBack();else finish();
        });
    }
    @Override public void onBackPressed(){back();}
    @Override protected void onPause(){if(page!=null)page.onPause();super.onPause();}
    @Override protected void onResume(){super.onResume();if(page!=null)page.onResume();}
    @Override protected void onDestroy(){
        gone=true;operation++;io.execute(this::closeWriter);io.shutdown();
        if(conn!=null){try{conn.close();}catch(IllegalStateException ignored){}conn=null;}
        if(page!=null){root.removeView(page);page.stopLoading();page.destroy();page=null;}
        super.onDestroy();
    }
}
