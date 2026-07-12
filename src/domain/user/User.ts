import { Entity, EntityProps } from '../shared/Entity';

interface PartialUserProps {
  email: string;
  name: string;
  password: string;
}

type UserProps = PartialUserProps & EntityProps;

export class User extends Entity {
  readonly email: string;
  readonly name: string;
  readonly password: string;

  constructor(props: UserProps) {
    super({ id: props.id, createdAt: props.createdAt, updatedAt: props.updatedAt });

    // initialize user props
    this.email = props.email;
    this.name = props.name;
    this.password = props.password;
  }
}