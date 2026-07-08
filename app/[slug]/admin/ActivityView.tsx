'use client';

import { ActivityEntry } from '@/types';
import { Icon } from '../../../components/Icon';
import { fmtWhen, naira } from '@/lib/helpers';

export function ActivityView({ activity }: Readonly<{ activity: ActivityEntry[] }>) {
  return (
    <div className="activity">
      {activity.map((a) => {
        const isPaid = a.action === 'marked';
        const isMoney = a.action.includes('contribution') || a.action.includes('expense');
        const icCls = isPaid ? 'paid' : isMoney ? 'money' : '';
        const icName = isPaid ? 'check' : isMoney ? 'coins' : a.action.includes('member') ? 'user' : a.action.includes('column') ? 'plusCol' : 'dues';
        return (
          <div className="act-row" key={a.id}>
            <div className={'act-ic ' + icCls}><Icon name={icName} size={16} /></div>
            <div className="act-body">
              <div className="act-text">
                <b>{a.who}</b> {a.action} <b>{a.target}</b>
                {a.detail ? <> · {a.detail}</> : null}
                {a.amount == null ? null : <> <span className="amt">{naira(a.amount)}</span></>}
              </div>
              <div className="act-time">{fmtWhen(a.when)}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
