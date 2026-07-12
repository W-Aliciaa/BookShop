import { Entity, EntityProps } from '../shared/Entity';

interface PartialBookProps {
  title: string;
  description: string;
  price: number;
  author: string;
  status: 'PUBLISHED' | 'SOLD';
  ownerId: number;
  soldAt: Date | null;
}

type BookProps = PartialBookProps & EntityProps;

export class Book extends Entity {
  readonly title: string;
  readonly description: string;
  readonly price: number;
  readonly author: string;
  readonly status: 'PUBLISHED' | 'SOLD';
  readonly ownerId: number;
  readonly soldAt: Date | null;

  constructor(props: BookProps) {
    super({ id: props.id, createdAt: props.createdAt, updatedAt: props.updatedAt });
    this.title = props.title;
    this.description = props.description;
    this.price = props.price;
    this.author = props.author;
    this.status = props.status;
    this.ownerId = props.ownerId;
    this.soldAt = props.soldAt;
  }
}