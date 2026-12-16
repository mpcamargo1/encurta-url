import { MessageType } from "./MessageType";

export interface Message {
    name?: string,
    body: string,
    type: MessageType
}