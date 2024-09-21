var userId = getCookie("userId");


document.getElementById("editForm")?.addEventListener("submit", function (event) {
    event.preventDefault();
    
    // TODO: upload changes, handle them server side
})



function addArtistInput() {
    
    let input = document.createElement("input");
    input.setAttribute("type", "text");
    input.setAttribute("class", "inputAttribute");
    input.setAttribute("type", "text");
    document.getElementsByClassName("detailArtist")[0].appendChild(input);
}