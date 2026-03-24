const db = new PouchDB('Bookshelf'); //make the database

showShelf();

//when someone submits the form
document.getElementById('newBookForm').addEventListener('submit', function(e) {
    e.preventDefault(); //stop the page from refreshing
    
    //takes the data from the inputs
    const title = document.getElementById('title').value;
    const author = document.getElementById('author').value;
    const genre = document.getElementById('genre-dropdown').value;
    const pages = document.getElementById('pages').value;
    const dateStarted = document.getElementById('started').value;
    const dateFinished = document.getElementById('finished').value;
    const rating = document.getElementById('stars').value;
    const review = document.getElementById('review').value;

    //error checking
    if (!title || !author) {
        alert("Please fill in required fields!");
        return;
    }

    //save the data
    db.post({
        _id: new Date().toISOString(),
        title: title,
        author: author,
        genre: genre,
        pages: pages,
        dateStarted: dateStarted,
        dateFinished: dateFinished,
        rating: rating,
        review: review
    }).then(function(response) {
        console.log(response);
        showShelf(); //display the new data
        newBookForm.reset();
    }).catch(function(err) {
        console.log(err);
    });
});

function showShelf() {
    db.allDocs({include_docs: true, descending: false}).then(function(result) {
        const length = result.total_rows;
        var numExtraShelves;
        if (length > 9) {
            numExtraShelves = Math.floor(length/9); //nine books/shelf
        } else {
            numExtraShelves = 0;
        }
        

        const data = result.rows.map(row => row.doc);

        //the main shelf
        const shelf = document.getElementById("shelf1");
        const books = shelf.children[0];
        const shelfBase = shelf.children[1];
        books.innerHTML = '';

        //any additional shelves needed
        const shelves = document.getElementById("shelves"); //the container div for all shelves
        const existingShelves = shelves.children;

        let extraShelves = []

        for (i=1; i<existingShelves.length; i++) { //remove any extra shelves (in case there are less books now than there were)
            existingShelves[i].remove();
        }

        for (let i=0; i<numExtraShelves; i++) {
            //create a new shelf & add it to the shelf section
            let newShelf = document.createElement("div");
            newShelf.className = "shelf";
            shelves.appendChild(newShelf);

            //add a space for books & a base shelf
            let newBooks = books.cloneNode(true);
            let newShelfBase = shelfBase.cloneNode(true);
            newShelf.appendChild(newBooks);
            newShelf.appendChild(newShelfBase);

            //add the table to extraShelves
            extraShelves.push(newBooks);
        }

        var i = 0; //for switching shelves
        var shelfInUse = books;
        //fill out the table
        data.forEach(function(row) {
            console.log(row._id + ", " + i);

            if (i >= 9) { //use the next shelf if the first one is full
                shelfNum = Math.floor(i/9)-1;
                shelfInUse = extraShelves[shelfNum];
            }

            //set colour based on genre
            let colour = ""
            if (row.genre == "Mystery") {
                colour = "crimson"
            } else if (row.genre == "Fantasy") {
                colour = "forestgreen"
            } else if (row.genre == "Romance") {
                colour = "pink";
            } else if (row.genre == "Historical Fiction") {
                colour = "plum";
            } else if (row.genre == "Horror") {
                colour = "darkorange"
            } else if (row.genre == "Science Fiction") {
                colour = "darkcyan";
            } else {
                colour = "goldenrod"
            }

            let width = Math.floor((Math.random()*100)+100) //randomise width for the books
            
            shelfInUse.innerHTML += `
                <tr id=${row._id} onclick="showInfo(this)" style="background-color:${colour};width:${width}px;">
                    <td>
                        ${row.author} <br/>
                        ${row.title}
                    </td>
                    <td class="hiddenRow">
                        ${row.genre}
                    </td>
                    <td class="hiddenRow">
                        ${row.pages}
                    </td>
                    <td class="hiddenRow">
                        ${row.dateStarted}
                    </td> 
                    <td class="hiddenRow">
                        ${row.dateFinished}
                    </td>
                    <td class="hiddenRow">
                        ${row.rating}
                    </td>
                    <td class="hiddenRow">
                        ${row.review}
                    </td>
                    <td class="hiddenRow">
                        ${row._id}
                    </td>
                </tr>
            `;

            i++;
        });
    }).catch(function(err) { //show if there's an error
        console.log(err);
    });
}

function showInfo(row) {

    const info = row.getElementsByTagName("td");

    let title = info[0].childNodes[2].nodeValue;
    let author = info[0].childNodes[0].nodeValue;
    let genre = info[1].childNodes[0].nodeValue;

    let pageCount = info[2].childNodes[0].nodeValue;
    if (pageCount == "\n                        \n                    ") {
        pageCount = "[Length not set]"
    } else {
        pageCount += " pages"
    }

    let dateStarted = info[3].childNodes[0].nodeValue;
    if (dateStarted == "\n                        \n                    ") {
        dateStarted = "[Date not set] to "
    } else {
        dateStarted += " to "
    }

    let dateFinished = info[4].childNodes[0].nodeValue;
    if (dateFinished == "\n                        \n                    ") {
        dateFinished = "[Date not set]"
    }

    let rating = info[5].childNodes[0].nodeValue;

    let review = info[6].childNodes[0].nodeValue;
    if (review == "\n                        \n                    ") {
        review = "[No review]"
    }

    let id = info[7].childNodes[0].nodeValue.toString().trim();

    let note = document.getElementById("bookInfo");
    note.innerHTML = (
        title + "<br/>" +
        "by: " + author + "<br/>" + "<br/>" +
        "Genre: " + genre + "<br/>" +
        "Length: " + pageCount + "<br/>" +
        "Read: " + dateStarted + dateFinished + "<br/>" + "<br/>" +
        "Rating: " + `<input type="range" min="0.5" max="5" step="0.5" value="${rating}" style="--val: ${rating}" class="stars">` + "<br/>" +
        "Review: " + review + "<br/>" +
        `<button onclick="removeBook('${id}', parentNode)">Remove Book</button` + "<br/>"
    );
    note.style.display = "block";

    //position the sticky note
    const form = document.getElementById("newBookForm");
    var formRect = form.getBoundingClientRect();
    let formBottom = formRect.bottom;

    var bookRect = row.getBoundingClientRect();
    let bookX = bookRect.left;
    let bookBottom = bookRect.bottom;

    let y = formBottom - bookBottom + 50;

    bookX = bookX.toString() + "px";
    y = "-" + y.toString() + "px";

    note.style.left = bookX;
    note.style.top = y;
}

function removeBook(id, element) {
    element.style.display = "block"; //show the note, which calls hide(this) when clicked
    
    let row = document.getElementById(`${id}`);
    let title = row.getElementsByTagName("td")[0].childNodes[2].nodeValue.toString().trim(); //get the title from the table, remove extra whitespace

    if (confirm(`Remove '${title}' from the shelf? This action can't be undone.`)) {
        db.get(`${id}`).then(function (doc) {
            console.log(doc);
            db.remove(doc);
            console.log(db.allDocs({include_docs: true, descending: false}));
            showShelf();
        })
    }
}

function hide(element) {
    element.style.display = "none";
}