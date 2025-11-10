window.onload = function() {
    // initialize map
    var map = L.map('map').setView([20, 0], 2);
  
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: 'Map data © OpenStreetMap'
    }).addTo(map);
  
    // custom icons for categories
    var icons = {
      park: L.icon({
        iconUrl: 'https://cdn-icons-png.flaticon.com/512/854/854878.png',
        iconSize: [25, 25]
      }),
      museum: L.icon({
        iconUrl: 'https://cdn-icons-png.flaticon.com/512/684/684908.png',
        iconSize: [25, 25]
      }),
      restaurant: L.icon({
        iconUrl: 'https://cdn-icons-png.flaticon.com/512/3075/3075977.png',
        iconSize: [25, 25]
      })
    };
  
    // location data
    var places = [
      {
        name:"Statue of Liberty",
        lat:40.6892, lng:-74.0445, type:"museum",
        desc:"Gift from France in 1886, symbol of freedom.",
        img:"https://upload.wikimedia.org/wikipedia/commons/a/a1/Statue_of_Liberty_7.jpg"
      },
      {
        name:"Central Park",
        lat:40.7812, lng:-73.9665, type:"park",
        desc:"Large public park in New York City.",
        img:"https://upload.wikimedia.org/wikipedia/commons/a/ae/Central_Park_in_October_2022_-_5.jpg"
      },
      {
        name:"Louvre Museum",
        lat:48.8606, lng:2.3376, type:"museum",
        desc:"Famous museum in Paris, France.",
        img:"https://upload.wikimedia.org/wikipedia/commons/3/3a/Louvre_Museum_Wikimedia_Commons.jpg"
      },
      {
        name:"Golden Gate Bridge",
        lat:37.8199, lng:-122.4783, type:"park",
        desc:"Iconic suspension bridge in San Francisco.",
        img:"https://upload.wikimedia.org/wikipedia/commons/5/58/Golden_Gate_Bridge_from_Battery_Spencer.jpg"
      },
      {
        name:"Tokyo Sushi Bar",
        lat:35.6895, lng:139.6917, type:"restaurant",
        desc:"Authentic sushi in Tokyo.",
        img:"https://upload.wikimedia.org/wikipedia/commons/6/60/Sushi_platter.jpg"
      },
      {
        name:"Sydney Opera House",
        lat:-33.8568, lng:151.2153, type:"museum",
        desc:"Famous landmark in Sydney, Australia.",
        img:"https://upload.wikimedia.org/wikipedia/commons/4/40/Sydney_Opera_House_and_Harbour_Bridge_Dusk_%282%29_2019-06-21.jpg"
      }
    ];
  
    var markers = [];
    var userMarker;
    var searchMarker;
  
    // create popup HTML
    function popupHtml(p) {
      return "<b>" + p.name + "</b><br>" + p.desc +
             "<br><img src='" + p.img + "' alt='" + p.name + "'>";
    }
  
    // show markers
    function showMarkers(filter) {
      markers.forEach(m => map.removeLayer(m));
      markers = [];
  
      places.forEach(p => {
        if (filter == "all" || !filter || p.type == filter) {
          var icon = icons[p.type] || undefined;
          var m = L.marker([p.lat, p.lng], {icon: icon}).addTo(map);
          m.bindPopup(popupHtml(p));
          markers.push(m);
        }
      });
    }
  
    showMarkers("all");
  
    // search function
    function doSearch() {
      var q = document.getElementById("searchBox").value.toLowerCase();
      if (!q) return;
  
      var found = places.find(p =>
        p.name.toLowerCase().includes(q) ||
        p.type.toLowerCase().includes(q)
      );
  
      if (found) {
        map.setView([found.lat, found.lng], 13);
  
        var marker = markers.find(m =>
          m.getLatLng().lat === found.lat && m.getLatLng().lng === found.lng
        );
        if (marker) marker.openPopup();
        return;
      }
  
      // online search using OpenStreetMap
      fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}`)
        .then(res => res.json())
        .then(data => {
          if (data.length > 0) {
            var lat = parseFloat(data[0].lat);
            var lon = parseFloat(data[0].lon);
            map.setView([lat, lon], 13);
  
            if (searchMarker) map.removeLayer(searchMarker);
            searchMarker = L.marker([lat, lon]).addTo(map)
              .bindPopup(data[0].display_name)
              .openPopup();
          } else {
            alert("Place not found");
          }
        })
        .catch(() => alert("Error searching location"));
    }
  
    document.getElementById("searchBtn").onclick = doSearch;
  
    // filters
    document.querySelectorAll(".filter").forEach(btn => {
      btn.onclick = function() {
        showMarkers(btn.getAttribute("data-type"));
      };
    });
  
    // geolocation (My Location)
    document.getElementById("locBtn").onclick = function() {
      map.locate({setView:true, maxZoom:14});
    };
  
    map.on("locationfound", function(e) {
      if (userMarker) map.removeLayer(userMarker);
      userMarker = L.marker(e.latlng).addTo(map).bindPopup("You are here").openPopup();
    });
  
    map.on("locationerror", function() {
      alert("Could not find your location");
    });
  
    // reset button
    document.getElementById("resetBtn").onclick = function() {
      map.setView([20, 0], 2);
      showMarkers("all");
    };
  };
  