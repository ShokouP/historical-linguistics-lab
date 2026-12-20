const phoneticKeys=[
 ['拟音标记',['*','ˤ','ʰ','ʷ','ʲ','ː','ʔ','ʕ','ʡ','ʢ','ˀ','ⁿ','ᵐ','ᴮ','ᶜ','˥','˦','˧','˨','˩','¹','²','³','⁴','⁵','⁶','⁷','⁸','⁹']],
 ['辅音',['ŋ','ɲ','ɳ','ɴ','ɡ','ɢ','χ','ʁ','ɣ','ɦ','ɕ','ʑ','ʃ','ʒ','ʈ','ɖ','ʂ','ʐ','ɬ','ɮ','ɹ','ɻ','ɾ','ɸ','β','θ','ð','tɕ','dʑ']],
 ['元音',['ə','ɛ','ɪ','ɔ','ʊ','ʌ','æ','ɑ','ɐ','ɒ','ɜ','ɤ','ɨ','ɯ','ɿ','ʅ','ʉ','ʏ','ø','œ','ɚ','ä','ö','ü','â','ê','î','ô','û']],
 ['音节与转写',['ṅ','ñ','ś','ṣ','ḥ','ā','ī','ū','ṛ','ḍ','ṭ','ṇ','ṃ','་','།','·','◦','̥','̠','̩','̃','̯','͡','-','.','[',']','(',')']]
];
function showKeys(){
 let a=$('tipkeys'),button=document.querySelector('[data-do=keyboard]');if(!a.innerHTML){
  a.innerHTML='<div class="line"><h3>插入音标和转写符号</h3><div class="actions">'+btn('erase','退一格','mini')+btn('keyboard','收起','mini')+'</div></div>'+
  phoneticKeys.map(([n,l])=>'<div class="keyline"><span class="hint">'+n+'</span><div class="keycaps">'+l.map(x=>btn('key',nat(/^\p{M}/u.test(x)?'◌'+x:x),'keycap',x,'插入 '+x+' · '+cp(x))).join('')+'</div></div>').join('')+hint('点击符号插入光标所在处。带虚线圆圈的键只插入附加符号，可接在字母后。');
 }
 a.hidden=!a.hidden;if(button)button.setAttribute('aria-expanded',String(!a.hidden));
 if(!a.hidden)$('q').focus({preventScroll:true});
}
function virtualKey(v,remove){
 let el=$('q'),a=el.selectionStart,b=el.selectionEnd;
 if(remove&&a===b&&a)a-=([...el.value.slice(0,a)].pop()||'').length;
 if(el.value.length-b+a+v.length>el.maxLength)return;
 el.setRangeText(v,a,b,'end');el.focus({preventScroll:true});requestInput()
}
