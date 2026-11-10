import { Server } from "socket.io"

let io: Server

export const SetIO = (socketIO: Server) => {
    io = socketIO
}

export const GetIO = () => {

    if(!io){
        throw new Error('socket.io has not been initialized')
    }

    return io
}

