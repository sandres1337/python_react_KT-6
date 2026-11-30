export type Category = {
  name: string;
  color: string;
};

export type TicketMessage = {
  id: string;
  author: string;
  text: string;
  createdAt: string;
};

export type Ticket = {
  id: string;
  title: string;
  description: string;
  status: "open" | "in_progress" | "closed";
  author: string;
  createdAt: string;
  category: Category;
  messages: TicketMessage[];
};
