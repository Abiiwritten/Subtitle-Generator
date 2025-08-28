Assignment 1 - REST API Project - Response to Criteria
================================================

Overview
------------------------------------------------

- **Name:** Abhinav Kumar 
- **Student number:** n11550058
- **Application name:** Subtitle Generator
- **Two line description:** This app generates subtitles for an inputted video using an ai model by vosk. It then burns these subtitles onto video via ffmpeg. The user can download the transcribed video, the subtitle file and the audio file.


Core criteria
------------------------------------------------

### Containerise the app

- **ECR Repository name:**n11550058/repo:assignment_1
- **Video timestamp:** 0:19
- **Relevant files:**
    - /Dockerfile
    - /docker-compose.yml

### Deploy the container

- **EC2 instance ID:** i-02b99ff4a2e35b969
- **Video timestamp:** 0:22

### User login

- **One line description:** Hard-coded username/password list.  Using JWTs for sessions.
- **Video timestamp:** 0:48
- **Relevant files:**
    - /routes/auth.js

### REST API

- **One line description:** REST API with endpoints and HTTP methods (GET, POST, PUT, DELETE), and appropriate status codes
- **Video timestamp:** 0:48
- **Relevant files:**
    - /routes/auth.js
    - /routes/fileUtils.js
    - /index.js

### Data types

- **One line description:**
- **Video timestamp:**
- **Relevant files:**
    - 

#### First kind

- **One line description:** Video Files
- **Type:** Unstructured 
- **Rationale:** Videos are too large for database.
- **Video timestamp:** 2:15
- **Relevant files:**
    - /routes/fileUtils.js 22 (/upload route)
    - /transcribe.js lines: 51 103
    - /audiosUtils.js 14 (extract audio function)
    - /uploads/
    - /videos/

#### Second kind

- **One line description:**
- **Type:** Video File metadata, file path, user id for ownership, upload time
- **Rationale:** Structured, no ACID requirements
- **Video timestamp:** 2:30
- **Relevant files:**
  - /db.js
  - /fileUtils.js 184 (search database for videos in /myvideo route)

### CPU intensive task

 **One line description:** Uses ffmpeg to burn on generated subtitles onto video file
- **Video timestamp:** 3:30
- **Relevant files:**
    - /transcribe.js line: 103

### CPU load testing

 **One line description:** Using a high resolution video of a large file size
- **Video timestamp:** 2:50
- **Relevant files:**
    - /loadtestvideo (additionally provided in source code for assignment purpose)

Additional criteria
------------------------------------------------

### Extensive REST API features

- **One line description:** Filtering and Pagination features within the myvideos route
- **Video timestamp:** 1:55
- **Relevant files:**
    - /fileUtils.js

### External API(s)

- **One line description:** Not attempted
- **Video timestamp:**
- **Relevant files:**
    - 

### Additional types of data

- **One line description:** Utilises additional types of data in form of Structured no ACID .srt files and Unstructured .wav files 
- **Video timestamp:** 2:45
- **Relevant files:**
    - /transcribe.js
    - /db.js
    - /audioUtils.js

### Custom processing

- **One line description:** Not attempted
- **Video timestamp:**
- **Relevant files:**
    - 

### Infrastructure as code

- **One line description:** Utilised docker-compose to create the application and mariadb container and connect them via networks
- **Video timestamp:**
- **Relevant files:**
    - /docker-compose.yml
    - /docker-compose (ec2 version).yml

### Web client

- **One line description:** Basic webclient able to access to all endpoints
- **Video timestamp:** 3:45
- **Relevant files:**
    - /public/index.html
    - /public/webscript.js    

### Upon request

- **One line description:** Not attempted
- **Video timestamp:**
- **Relevant files:**
    - 
