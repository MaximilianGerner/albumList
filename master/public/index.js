let page = 1;

let isLoading = false;

window.onscroll = function () {
    if (isLoading) return;

    if ((window.innerHeight + window.scrollY) + 200 >= document.body.offsetHeight) {
        isLoading = true;

        console.log("You've reached the bottom of the page!");

        page++;
        
        loadMoreContent().then(() => {
            isLoading = false;
        });
    }
};


async function loadMoreContent() {

    const orderBy = document.getElementById("orderBy").value;
    const orderDir = document.getElementById("orderDir").value;

    fetch("/api/loadAlbums?p=" + page + "&orderBy=" + orderBy + "&orderDir=" + orderDir)
        .then(res => res.json())
        .then(function (json) {
            console.log(json);

            const ul = document.getElementById('data');

            json.forEach(album => {
                let li = document.createElement('li');

                let a = document.createElement('a');
                a.setAttribute("href", "/album/" + album.albumId);


                const albumTitle = document.createElement("h3");
                albumTitle.innerHTML = album.albumName;
                a.appendChild(albumTitle);


                const albumArtist = document.createElement("h4");
                albumArtist.innerHTML = album.artists;
                a.appendChild(albumArtist);


                const averageRating = document.createElement("p");
                if (album.averageRating) {
                    averageRating.innerHTML = album.averageRating;
                } else {
                    averageRating.innerHTML = "NA";
                }
                a.appendChild(averageRating);


                const image = document.createElement("img");
                image.setAttribute("onerror", "this.src='/components/loading.gif';");
                image.setAttribute("src", album.coverLink);
                image.setAttribute("width", "100px");
                image.setAttribute("height", "100px");
                a.appendChild(image);


                const releaseDate = document.createElement("p");
                releaseDate.innerHTML = (new Date(album.releaseDate)).toLocaleDateString("de-DE");
                a.appendChild(releaseDate);


                const genres = document.createElement("p");
                genres.innerHTML = album.genres;
                a.appendChild(genres);


                li.appendChild(a);

                ul.appendChild(li);

            })
        });


    // Simulate network delay
    return new Promise(resolve => setTimeout(resolve, 1000));
}


function applyFilter() {
    
    page = 1;
    
    const ul = document.getElementById('data');
    
    ul.innerHTML = "";
    
    loadMoreContent();
}