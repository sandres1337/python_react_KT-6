import { gql } from "@apollo/client";
import type { TypedDocumentNode } from "@graphql-typed-document-node/core";
import type { Ticket } from "./types";

type AllTicketsData = {
  allTickets: Ticket[];
};

type AllTicketsVars = {
  status?: string;
};

export const GET_TICKETS: TypedDocumentNode<AllTicketsData, AllTicketsVars> = gql`
  query GetTickets($status: String) {
    allTickets(status: $status) {
      id
      title
      description
      status
      author
      createdAt
      category {
        name
        color
      }
      messages {
        id
        author
        text
        createdAt
      }
    }
  }
`;

export const CREATE_TICKET: TypedDocumentNode<
  { createTicket: Ticket },
  { title: string; description: string; categoryKey: string; author: string }
> = gql`
  mutation CreateTicket(
    $title: String!
    $description: String!
    $categoryKey: String!
    $author: String!
  ) {
    createTicket(
      title: $title
      description: $description
      categoryKey: $categoryKey
      author: $author
    ) {
      id
    }
  }
`;

export const UPDATE_TICKET_STATUS: TypedDocumentNode<
  { updateTicketStatus: Ticket | null },
  { id: string; status: string }
> = gql`
  mutation UpdateTicketStatus($id: ID!, $status: String!) {
    updateTicketStatus(id: $id, status: $status) {
      id
      status
    }
  }
`;

export const ADD_TICKET_MESSAGE: TypedDocumentNode<
  { addTicketMessage: Ticket | null },
  { ticketId: string; author: string; text: string }
> = gql`
  mutation AddTicketMessage($ticketId: ID!, $author: String!, $text: String!) {
    addTicketMessage(ticketId: $ticketId, author: $author, text: $text) {
      id
    }
  }
`;

export const DELETE_TICKET: TypedDocumentNode<
  { deleteTicket: boolean },
  { id: string }
> = gql`
  mutation DeleteTicket($id: ID!) {
    deleteTicket(id: $id)
  }
`;
