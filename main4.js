// function([string1, string2],target id,[color1,color2])    
 consoleText(['We show you now', 'Electronics'], 'text',['black','orange']);

function consoleText(words, id, colors) {
  if (colors === undefined) colors = ['#black'];
  var visible = true;
  var con = document.getElementById('console');
  var letterCount = 1;
  var x = 1;
  var waiting = false;
  var target = document.getElementById(id)
  target.setAttribute('style', 'color:' + colors[0])
  window.setInterval(function() {

    if (letterCount === 0 && waiting === false) {
      waiting = true;
      target.innerHTML = words[0].substring(0, letterCount)
      window.setTimeout(function() {
        var usedColor = colors.shift();
        colors.push(usedColor);
        var usedWord = words.shift();
        words.push(usedWord);
        x = 1;
        target.setAttribute('style', 'color:' + colors[0])
        letterCount += x;
        waiting = false;
      }, 1000)
    } else if (letterCount === words[0].length + 1 && waiting === false) {
      waiting = true;
      window.setTimeout(function() {
        x = -1;
        letterCount += x;
        waiting = false;
      }, 1000)
    } else if (waiting === false) {
      target.innerHTML = words[0].substring(0, letterCount)
      letterCount += x;
    }
  }, 120)
  window.setInterval(function() {
    if (visible === true) {
      con.className = 'console-underscore hidden'
      visible = false;

    } else {
      con.className = 'console-underscore'

      visible = true;
    }
  }, 400)
}

 //حركه يدي لون للينك دا طالما انا ف الصفحه دي
  
 let  aElectronics = document.querySelectorAll(".aElectronics")


 if(window.location.pathname.endsWith("index4.html") ){
  for(let i =0 ; i< aElectronics.length ; i++){
aElectronics[i].style.color = "orange"
aElectronics[i].style.fontWeight = "bold"
  }

}



let list = document.querySelector(".list");
let bars = document.getElementById("bars");
function openList() {
    if (list.style.display == "" ) {
        list.style.display = "flex";
        bars.innerHTML = `<i class="fa-solid fa-angle-down"></i>`;
    } 

    else if (list.style.display == "flex") {
        list.style.display = "none";
        bars.innerHTML =`<i class="fa-solid fa-bars"></i>` ;
    }    
      else if (list.style.display == "none" ) {
        list.style.display = "flex";
        bars.innerHTML = `<i class="fa-solid fa-angle-down"></i>`;
}
}

//الحته دي علشان لما تدوس في اي حته ف الصفحه الليست تتشال لو ظهره ودي غشيتها من الذكاء الاصطباحي
window.addEventListener("click", function (e) {
  // لو القائمة ظاهرة
  if (list.style.display === "flex") {
    // وتدوس في مكان مش جوه BTNlist (يعني الزر أو القائمة)
    if (!e.target.closest(".BTNlist")) {
      list.style.display = "none";
      bars.innerHTML = `<i class="fa-solid fa-bars"></i>`;
    }
  }
});

 let scr = document.getElementById("scroll")

 window.onscroll = function(){
if(scrollY >=450){
  scr.style.display = "block"

 }else {
scr.style.display ="none"
 }
}


scr.onclick = function(){
scroll({

  top:0,
  behavior:"smooth"
})

}


let shopPage = document.querySelector(".shopPage")
let lovePage = document.querySelector(".lovePage")


 function shopIcon(){
if(shopPage.style.display === "none" || shopPage.style.display === "" ){
shopPage.style.display = "flex"

}else{
  shopPage.style.display = "none"
}

}


 function loveIcon(){
if(lovePage.style.display === "none" || lovePage.style.display === "" ){
lovePage.style.display = "flex"

}else{
  lovePage.style.display = "none"
}

}



document.addEventListener("click", function (e) {
  // لو الضغط مش جوه shopPage ومش على أيقونة الشوب
  if (!shopPage.contains(e.target) && !e.target.closest(".fa-cart-shopping")) {
    shopPage.style.display = "none";
  }

  // لو الضغط مش جوه lovePage ومش على أيقونة الهارت
  if (!lovePage.contains(e.target) && !e.target.closest(".fa-heart")) {
    lovePage.style.display = "none";
  }
});

