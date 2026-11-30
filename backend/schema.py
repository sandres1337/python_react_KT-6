from datetime import datetime
from typing import List, Optional
from uuid import uuid4
import strawberry


@strawberry.type
class Category:
    name: str
    color: str


@strawberry.type
class TicketMessage:
    id: strawberry.ID
    author: str
    text: str
    created_at: str


@strawberry.type
class Ticket:
    id: strawberry.ID
    title: str
    description: str
    status: str  # "open" | "in_progress" | "closed"
    author: str
    created_at: str
    category: Category
    messages: List[TicketMessage]


CATEGORIES = {
    "tech": Category(name="Тех. сбой", color="red"),
    "billing": Category(name="Оплата", color="amber"),
    "account": Category(name="Аккаунт", color="blue"),
}


def now_time() -> str:
    return datetime.now().strftime("%H:%M")


tickets_db: List[Ticket] = [
    Ticket(
        id=strawberry.ID(str(uuid4())),
        title="Ошибка 502 при оплате заказа",
        description="При нажатии кнопки «Оплатить» страница зависает и выдаёт ошибку шлюза.",
        status="in_progress",
        author="Oleg",
        created_at="14:10",
        category=CATEGORIES["billing"],
        messages=[
            TicketMessage(
                id=strawberry.ID(str(uuid4())),
                author="Oleg",
                text="Пробовал с двух разных карт, ошибка повторяется.",
                created_at="14:11",
            ),
            TicketMessage(
                id=strawberry.ID(str(uuid4())),
                author="Оператор",
                text="Здравствуйте! Уже проверяем логи платёжного шлюза.",
                created_at="14:13",
            ),
        ],
    ),
    Ticket(
        id=strawberry.ID(str(uuid4())),
        title="Не приходит письмо для сброса пароля",
        description="Запросил восстановление доступа 15 минут назад, во входящих и спаме пусто.",
        status="open",
        author="lesha",
        created_at="14:25",
        category=CATEGORIES["account"],
        messages=[
            TicketMessage(
                id=strawberry.ID(str(uuid4())),
                author="lesha",
                text="Почта на домене mail.ru, проверьте отправку пожалуйста.",
                created_at="14:25",
            ),
        ],
    ),
]


@strawberry.type
class Query:
    @strawberry.field
    def all_tickets(self, status: Optional[str] = None) -> List[Ticket]:
        if status and status != "all":
            return [t for t in tickets_db if t.status == status]
        return tickets_db

    @strawberry.field
    def ticket(self, id: strawberry.ID) -> Optional[Ticket]:
        for t in tickets_db:
            if t.id == id:
                return t
        return None


@strawberry.type
class Mutation:
    @strawberry.mutation
    def create_ticket(
        self,
        title: str,
        description: str,
        category_key: str,
        author: str,
    ) -> Ticket:
        category = CATEGORIES.get(category_key, CATEGORIES["tech"])
        new_ticket = Ticket(
            id=strawberry.ID(str(uuid4())),
            title=title.strip(),
            description=description.strip(),
            status="open",
            author=author.strip() or "Гость",
            created_at=now_time(),
            category=category,
            messages=[
                TicketMessage(
                    id=strawberry.ID(str(uuid4())),
                    author=author.strip() or "Гость",
                    text=description.strip(),
                    created_at=now_time(),
                )
            ],
        )
        tickets_db.insert(0, new_ticket)
        return new_ticket

    @strawberry.mutation
    def update_ticket_status(self, id: strawberry.ID, status: str) -> Optional[Ticket]:
        for t in tickets_db:
            if t.id == id:
                t.status = status
                return t
        return None

    @strawberry.mutation
    def add_ticket_message(
        self,
        ticket_id: strawberry.ID,
        author: str,
        text: str,
    ) -> Optional[Ticket]:
        for t in tickets_db:
            if t.id == ticket_id:
                t.messages.append(
                    TicketMessage(
                        id=strawberry.ID(str(uuid4())),
                        author=author.strip() or "Гость",
                        text=text.strip(),
                        created_at=now_time(),
                    )
                )
                return t
        return None

    @strawberry.mutation
    def delete_ticket(self, id: strawberry.ID) -> bool:
        for i, t in enumerate(tickets_db):
            if t.id == id:
                tickets_db.pop(i)
                return True
        return False


schema = strawberry.Schema(query=Query, mutation=Mutation)
