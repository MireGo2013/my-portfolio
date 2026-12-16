import { ApiProperty } from '@nestjs/swagger';

export class WorkDto {
  @ApiProperty({ example: 'gazprombank-leasing' })
  slug!: string;

  @ApiProperty({
    type: String,
    nullable: true,
    description: 'null, если проект указан без компании',
    example: 'СофтИнформ (аутстаф)',
  })
  company!: string | null;

  @ApiProperty({
    example: 'Газпромбанк Лизинг — проверка клиентов и согласование сделок',
  })
  project!: string;

  @ApiProperty({ example: 'Fullstack Developer' })
  role!: string;

  @ApiProperty()
  summary!: string;

  @ApiProperty({ example: '2024-02', description: 'Месяц начала, YYYY-MM' })
  startDate!: string;

  @ApiProperty({
    type: String,
    nullable: true,
    example: '2025-05',
    description: 'Месяц окончания, YYYY-MM. null, если работа продолжается',
  })
  endDate!: string | null;

  @ApiProperty({ type: [String] })
  responsibilities!: string[];

  @ApiProperty({ type: [String] })
  achievements!: string[];

  @ApiProperty({ type: [String] })
  stack!: string[];
}
