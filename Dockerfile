FROM node:26-alpine
RUN apk add --no-cache git ffmpeg libwebp-tools python3 make g++
ADD https://codeload.github.com/souravkl11/raganork-md/tar.gz/refs/heads/main /tmp/main.tar.gz
RUN git clone --depth 1 -b main https://github.com/souravkl11/raganork-md /rgnk
WORKDIR /rgnk
RUN mkdir -p temp
ENV TZ=Asia/Kolkata
RUN npm install -g --force yarn pm2
RUN yarn install
COPY health-server.js /health-server.js
ENV PORT=3000
ENV SESSION=RGNK~nw4G0XfW
ENV DATABASE_URL=postgresql://fardeen534_uua3_user:YYsTp88BdndNPrHdNEZGlFBSrviAgOba@dpg-dc756cvlk1mc739ibb30-a.oregon-postgres.render.com/fardeen534_uua3
CMD ["node", "/health-server.js"]
