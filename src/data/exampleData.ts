import {
  Activity,
  BASE_ACTIVITIES,
  ComponentKey,
} from '../data/activities';
import { Classroom, LessonRecord, ObservationLevel } from '../types/app';

export function buildExampleDataset(): {
  classrooms: Classroom[];
  records: LessonRecord[];
  planIds: number[];
} {
  const classA: Classroom = {
    id: 1001,
    name: '2º ano A (exemplo)',
    students: ['A01', 'A02', 'A03', 'A04', 'A05', 'A06', 'A07', 'A08', 'A09', 'A10'],
    goalPercent: 70,
    plannedLessons: 4,
  };

  const classB: Classroom = {
    id: 1002,
    name: '3º ano B (exemplo)',
    students: ['B01', 'B02', 'B03', 'B04', 'B05', 'B06', 'B07', 'B08'],
    goalPercent: 75,
    plannedLessons: 4,
  };

  const act = (id: number): Activity =>
    BASE_ACTIVITIES.find((a) => a.id === id) ?? BASE_ACTIVITIES[0];

  const makeObs = (
    students: string[],
    levels: ObservationLevel[]
  ): Record<string, ObservationLevel> => {
    const out: Record<string, ObservationLevel> = {};
    students.forEach((s, idx) => {
      if (levels[idx]) out[s] = levels[idx];
    });
    return out;
  };

  const today = new Date();
  const daysAgo = (n: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() - n);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
  };

  const records: LessonRecord[] = [
    {
      uid: 'demo-1',
      activityId: act(1).id,
      component: act(1).c as ComponentKey,
      title: act(1).t,
      date: daysAgo(28),
      classId: classA.id,
      className: classA.name,
      rating: 'Funcionou com ajustes',
      notes: 'Reduzimos a velocidade na linha curva para dar mais confiança.',
      quickCheck: 2,
      observations: makeObs(classA.students, [2, 2, 1, 3, 2, 1, 2, 2, 3, 2]),
    },
    {
      uid: 'demo-2',
      activityId: act(3).id,
      component: act(3).c,
      title: act(3).t,
      date: daysAgo(24),
      classId: classA.id,
      className: classA.name,
      rating: 'Funcionou bem',
      notes: 'Turma engajada com a metáfora do rio.',
      quickCheck: 2,
      observations: makeObs(classA.students, [3, 2, 2, 3, 2, 1, 3, 2, 3, 2]),
    },
    {
      uid: 'demo-3',
      activityId: act(4).id,
      component: act(4).c,
      title: act(4).t,
      date: daysAgo(19),
      classId: classA.id,
      className: classA.name,
      rating: 'Funcionou bem',
      notes: 'Aumentar distância apenas na segunda rodada funcionou bem.',
      quickCheck: 3,
      observations: makeObs(classA.students, [3, 3, 2, 3, 3, 2, 3, 3, 3, 2]),
    },
    {
      uid: 'demo-4',
      activityId: act(6).id,
      component: act(6).c,
      title: act(6).t,
      date: daysAgo(15),
      classId: classA.id,
      className: classA.name,
      rating: 'Funcionou bem',
      notes: 'Comandos de posição ficaram mais claros com demonstração visual.',
      quickCheck: 2,
      observations: makeObs(classA.students, [3, 2, 2, 3, 2, 2, 3, 2, 3, 3]),
    },
    {
      uid: 'demo-5',
      activityId: act(1).id,
      component: act(1).c,
      title: act(1).t,
      date: daysAgo(10),
      classId: classA.id,
      className: classA.name,
      rating: 'Funcionou bem',
      notes: 'Retomada após duas semanas: melhora visível na estabilidade dos braços.',
      quickCheck: 3,
      observations: makeObs(classA.students, [3, 3, 2, 3, 3, 2, 3, 3, 3, 3]),
    },
    {
      uid: 'demo-6',
      activityId: act(9).id,
      component: act(9).c,
      title: act(9).t,
      date: daysAgo(6),
      classId: classA.id,
      className: classA.name,
      rating: 'Funcionou com ajustes',
      notes: 'Sequências de 3 sons funcionaram melhor que 5 sons.',
      quickCheck: 2,
      observations: makeObs(classA.students, [2, 3, 2, 3, 2, 2, 2, 3, 3, 2]),
    },
    {
      uid: 'demo-7',
      activityId: act(10).id,
      component: act(10).c,
      title: act(10).t,
      date: daysAgo(3),
      classId: classA.id,
      className: classA.name,
      rating: 'Funcionou bem',
      notes: 'Boa cooperação nas duplas.',
      quickCheck: 3,
      observations: makeObs(classA.students, [3, 3, 3, 3, 2, 2, 3, 3, 3, 3]),
    },
    {
      uid: 'demo-8',
      activityId: act(11).id,
      component: act(11).c,
      title: act(11).t,
      date: daysAgo(1),
      classId: classA.id,
      className: classA.name,
      rating: 'Funcionou com ajustes',
      notes: 'Fitas coloridas nos pulsos ajudaram a diferenciar direita e esquerda.',
      quickCheck: 2,
      observations: makeObs(classA.students, [3, 2, 1, 3, 2, 2, 2, 3, 2, 2]),
    },
  ];

  return {
    classrooms: [classA, classB],
    records,
    planIds: [1, 3, 9],
  };
}
