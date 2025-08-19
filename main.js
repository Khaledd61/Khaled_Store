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


    var swiper = new Swiper(".mySwiper", {
      spaceBetween: 30,
      centeredSlides: true,
      autoplay: {
        delay: 4000,
        disableOnInteraction: false,
      },
        pagination: {
        el: ".swiper-pagination",
        clickable: true,
      },
    
      navigation: {
        nextEl: ".swiper-button-next",
        prevEl: ".swiper-button-prev",
      },
      loop : true
    });


  
    var swiper = new Swiper(".mySwiper-hero", {
      slidesPerView: 2,
      spaceBetween: 30,
      pagination: {
        el: ".swiper-pagination",
        clickable: true,
      },
       autoplay: {
        delay: 4000,
        disableOnInteraction: false,
      },
          navigation: {
        nextEl: ".swiper-button-next",
        prevEl: ".swiper-button-prev",
      },
      loop:true,
 breakpoints: {
  900: {
    slidesPerView: 3
  },
   1105: {
    slidesPerView: 4
  }
}

    });
    
    






 //حركه يدي لون للينك دا طالما انا ف الصفحه دي
  
 let aHome = document.querySelectorAll(".aHome")


 if(window.location.pathname.endsWith("index.html") ){
  for(let i =0 ; i< aHome.length ; i++){
aHome[i].style.color = "orange"
aHome[i].style.fontWeight = "bold"
  }

 }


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


