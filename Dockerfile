FROM node:18.4

WORKDIR /usr/src/app

COPY package*.json ./

RUN apt-get update && \
    apt-get install -y ffmpeg build-essential python3 g++ make

RUN npm install

COPY . .

RUN mkdir -p /usr/src/app/uploads


EXPOSE 3000

CMD ["node", "index.js"]
