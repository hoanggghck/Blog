import {
    WebSocketGateway,
    WebSocketServer,
    SubscribeMessage,
    MessageBody,
    ConnectedSocket,
    OnGatewayConnection,
    OnGatewayDisconnect,
    OnGatewayInit,
  } from '@nestjs/websockets';
import { Namespace, Socket } from 'socket.io';
import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { stripBearer, verifyAccessToken } from 'src/utils/token.util';
import { MyLogger } from 'src/logger/my.log';
  
@WebSocketGateway({
    namespace: "notifications",
})
@Injectable()
export class NotificationGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer()
    io: Namespace;

    constructor(
        private readonly logger: MyLogger,
        private readonly jwtService: JwtService,
    ) {}

    afterInit(): void {
        this.logger.log(`Websocket Gateway intilized`, 'NotificationGateway');
    }

    handleConnection(client: Socket) {
        try {
            const accessToken =
                (client.handshake.auth?.token as string) ||
                client.handshake.headers['authorization'];
            verifyAccessToken(this.jwtService, stripBearer(accessToken));
        } catch (e) {
            client.disconnect(true);
        }
    }

    handleDisconnect(socket: Socket) {
    //   console.log(`❌ Client disconnected: ${socket.id}`);
    }

    sendNotificationToUser(userId: string, message: string) {
        this.io.to(userId).emit('notification', { message });
    }

    @SubscribeMessage('join')
    handleJoin(@MessageBody() userId: string, @ConnectedSocket() client: Socket) {
        client.join(userId);
        return { event: 'joined', room: userId };
    }

    notifyUser(userId: string, payload: any) {
        this.io.to(userId).emit('notification', payload);
    }
}
  