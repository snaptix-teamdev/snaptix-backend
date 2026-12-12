import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import {
  DeleteAvatarMsResponseDto,
  DeleteAvatarPayload,
  FILES_MICROSERVICE_PATTERNS,
  MICROSERVICE_NAME,
  USER_ACCOUNTS_ERRORS,
} from '@snaptix/contracts';
import { ClientProxy } from '@nestjs/microservices';
import { UsersRepository } from '../../../../infrastructure/users.repository';
import { DomainException } from '@snaptix/common';
import { firstValueFrom } from 'rxjs';

class DeleteUserAvatarCommandRequest {
  userId: string;
}

export class DeleteUserAvatarCommand extends Command<void> {
  constructor(public dto: DeleteUserAvatarCommandRequest) {
    super();
  }
}

@CommandHandler(DeleteUserAvatarCommand)
export class DeleteUserAvatarUseCase implements ICommandHandler<
  DeleteUserAvatarCommand,
  void
> {
  private readonly logger = new Logger(DeleteUserAvatarUseCase.name);

  constructor(
    @Inject(MICROSERVICE_NAME.FILES) private files: ClientProxy,
    private usersRepository: UsersRepository,
  ) {}

  async execute({ dto }: DeleteUserAvatarCommand): Promise<void> {
    const user = await this.usersRepository.findById(dto.userId);

    if (!user) {
      throw new DomainException(USER_ACCOUNTS_ERRORS.USER_NOT_FOUND);
    }

    const oldStorageKey = user.profile.storageKey;

    if (!oldStorageKey) {
      return;
    }

    user.removeAvatar();
    await this.usersRepository.update(user);

    // TODO: Transactional Outbox
    try {
      await firstValueFrom(
        this.files.send<DeleteAvatarMsResponseDto, DeleteAvatarPayload>(
          FILES_MICROSERVICE_PATTERNS.FILES.DELETE_USER_AVATAR,
          { storageKey: oldStorageKey },
        ),
      );
    } catch (e) {
      this.logger.warn(
        `Failed to delete avatar: storageKey=${oldStorageKey}`,
        e,
      );
    }
  }
}
