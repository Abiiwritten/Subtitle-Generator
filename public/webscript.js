//base values for pagination when fetching videos
let currentPage = 1;
const limit = 10;

//logs user in to generate JWT token
async function login() {
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();

  try {
    const response = await fetch("/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    const data = await response.json();
    if (response.ok) {
      //save token to localStorage in the webbrowser
      localStorage.setItem("authToken", data.authToken);
      console.log("JWT stored:", data.authToken);

      document.getElementById("login-status").textContent = "Login successful!";
    } 
    else     
    {
        //if there is error passed from the login route
      document.getElementById("login-status").textContent = `${data.error}`;
    }
  } catch (error) {
    console.error(error);
    document.getElementById("login-status").textContent = "Failed to login";
  }
}

//allows the user to upload the video to the database
async function uploadVideo() {
  const fileInput = document.getElementById("videoFile");
  if (fileInput.files.length === 0) {
    alert("Please select a video file");
    return;
  }

  const formData = new FormData();
  formData.append("video", fileInput.files[0]);

  try {
    authToken =  localStorage.getItem("authToken");
    console.log(authToken);
   
    const response = await fetch("/file/upload", {
      method: "POST",
      headers: { Authorization: `Bearer ${authToken}` },
      body: formData,
    });

    const data = await response.json();

    if (response.ok) {
      document.getElementById("upload-status").textContent = ` Uploaded: ${data.filename}`;

    } else {
      document.getElementById("upload-status").textContent = ` ${data.error}`;

    }

  } catch (error) {
    console.error(error);
    document.getElementById("upload-status").textContent = " Upload failed";

  }
}

//lists all the users video based on the search bar input
async function fetchVideos() {
  try {
    authToken =  localStorage.getItem("authToken");
    const searchInput = document.getElementById("video-search");

    let searchParam = "all"; //default value
    if (searchInput && searchInput.value.trim() !== "") {
      searchParam = encodeURIComponent(searchInput.value.trim());
    }

    const response = await fetch(`/file/myvideos/${searchParam}?page=${currentPage}&limit=${limit}`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });

    const data = await response.json();
    const videoList = document.getElementById("video-list");
    videoList.innerHTML = "";

    if (response.ok) {
        data.your_videos.forEach(video => {
            const li = document.createElement("li");
            li.textContent = `${video.id}: ${video.filename} `;

            //download Transcribed Video button
            const downloadVideoBtn = document.createElement("button");
            downloadVideoBtn.textContent = "Download Transcribed Video";
            downloadVideoBtn.onclick = async () => {
                const authToken = localStorage.getItem("authToken");
                try {
                    const res = await fetch(`/file/download/video/${video.id}`, {
                        headers: { Authorization: `Bearer ${authToken}` }
                    });
                    if (!res.ok) {
                        alert("Download failed");
                        return;
                    }
                    const blob = await res.blob();
                    const url = window.URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = video.filename;
                    document.body.appendChild(a);
                    a.click();
                    a.remove();
                    window.URL.revokeObjectURL(url);
                } catch (err) {
                    alert("Download error");
                }
            };
            li.appendChild(downloadVideoBtn);

            //download Subtitles button
            const downloadSubtitleBtn = document.createElement("button");
            downloadSubtitleBtn.textContent = "Download Subtitles";
            downloadSubtitleBtn.onclick = async () => {
                const authToken = localStorage.getItem("authToken");
                try {


                    const res = await fetch(`/file/download/subtitles/${video.id}`, {
                        headers: { Authorization: `Bearer ${authToken}` }
                    });
                    if (!res.ok) {
                        alert("Subtitle download failed");
                        return;
                    }
                    const blob = await res.blob();
                    const url = window.URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    // Use .srt extension for subtitles
                    //formatting from ai for srt replace instead of using path replace
                    a.download = video.filename.replace(/\.[^/.]+$/, "") + ".srt";
                    document.body.appendChild(a);
                    a.click();
                    a.remove();
                    window.URL.revokeObjectURL(url);
                } catch (err) {
                    alert("Subtitle download error");
                }
            };
            li.appendChild(downloadSubtitleBtn);

            //download audio button
            const downloadAudioBtn = document.createElement("button");
            downloadAudioBtn.textContent = "Download Audio";
            downloadAudioBtn.onclick = async () => {
                const authToken = localStorage.getItem("authToken");
                try {
                    const res = await fetch(`/file/download/audio/${video.id}`, {
                        headers: { Authorization: `Bearer ${authToken}` }
                    });
                    if (!res.ok) {
                        alert("Audio download failed");
                        return;
                    }
                    const blob = await res.blob();
                    const url = window.URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    // Use .wav extension for audio
                    a.download = video.filename.replace(/\.[^/.]+$/, "") + ".wav";
                    document.body.appendChild(a);
                    a.click();
                    a.remove();
                    window.URL.revokeObjectURL(url);
                } catch (err) {
                    alert("Audio download error");
                }
            };
            li.appendChild(downloadAudioBtn);

            videoList.appendChild(li);
        });
    }
    else 
    {
      videoList.innerHTML = `<li>${data.error}</li>`;
    }
  } 
  catch (error) 
  {
    console.error(error);
    document.getElementById("video-list").innerHTML = `<li> Failed to fetch videos</li>`;
  }
}

//used for the next and previous paginations for the video list
function changePage(amount) {
  currentPage += amount;
  fetchVideos();
}
