import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useApp } from '../context/AppContext';
import { Header } from '../components/common/Header';
import { GlassBackdrop } from '../components/common/GlassBackdrop';
import { GlassCard } from '../components/common/GlassCard';
import { AddTransactionModal } from '../components/modals/AddTransactionModal';
import { Transaction, TransactionType } from '../types/finance';
import {
  Trash2,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Plus,
} from 'lucide-react-native';
import { spacing, borderRadius } from '../theme/spacing';
import { formatDateDDMMYYYY, parseDateToISO, getTodayDDMMYYYY } from '../utils/dateUtils';

export const FinanceScreen: React.FC = React.memo(() => {
  const { theme, settings, transactions, deleteTransaction } = useApp();
  const isTamil = settings.displayLanguage === 'ta';
  const currencySym = settings.currency.symbol;

  const [currentViewDate, setCurrentViewDate] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const [activeFilter, setActiveFilter] = useState<'income' | 'expense' | 'giving' | 'savings'>('expense');
  const [showAddModal, setShowAddModal] = useState(false);
  const [modalDefaultType, setModalDefaultType] = useState<TransactionType>('expense');
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  const handlePrevMonth = () => {
    setCurrentViewDate((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentViewDate((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1));
  };

  const handleResetToCurrentMonth = () => {
    const now = new Date();
    setCurrentViewDate(new Date(now.getFullYear(), now.getMonth(), 1));
  };

  const selectedYear = currentViewDate.getFullYear();
  const selectedMonth = currentViewDate.getMonth();
  const selectedYearMonthStr = `${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}`;
  const startOfMonthStr = `${selectedYearMonthStr}-01`;

  const monthOnlyFormatted = currentViewDate.toLocaleDateString(isTamil ? 'ta-IN' : 'en-US', {
    month: 'long',
  });

  const prevMonthDate = new Date(selectedYear, selectedMonth - 1, 1);
  const prevMonthNameFormatted = prevMonthDate.toLocaleDateString(isTamil ? 'ta-IN' : 'en-US', {
    month: 'long',
  });

  const isCurrentMonthNow = (() => {
    const now = new Date();
    return now.getFullYear() === selectedYear && now.getMonth() === selectedMonth;
  })();

  const carriedForwardBalance = useMemo(() => {
    let priorIncome = 0;
    let priorExpense = 0;
    let priorGiving = 0;
    let priorSavings = 0;

    transactions.forEach((tx) => {
      if (tx.date) {
        const iso = parseDateToISO(tx.date);
        if (iso < startOfMonthStr) {
          const amt = Number(tx.amount) || 0;
          if (tx.type === 'income') priorIncome += amt;
          else if (tx.type === 'expense') priorExpense += amt;
          else if (tx.type === 'savings') priorSavings += amt;
          else if (tx.type === 'tithe' || tx.type === 'offering' || tx.type === 'benevolence') {
            priorGiving += amt;
          }
        }
      }
    });

    return priorIncome - priorExpense - priorGiving - priorSavings;
  }, [transactions, startOfMonthStr]);

  const monthlyTransactions = useMemo(() => {
    return transactions.filter((t) => {
      if (!t.date) return false;
      const iso = parseDateToISO(t.date);
      return iso.startsWith(selectedYearMonthStr);
    });
  }, [transactions, selectedYearMonthStr]);

  const monthlyMetrics = useMemo(() => {
    let income = 0;
    let expense = 0;
    let tithes = 0;
    let offerings = 0;
    let benevolence = 0;
    let savings = 0;

    monthlyTransactions.forEach((tx) => {
      const amt = Number(tx.amount) || 0;
      if (tx.type === 'income') income += amt;
      else if (tx.type === 'expense') expense += amt;
      else if (tx.type === 'tithe') tithes += amt;
      else if (tx.type === 'offering') offerings += amt;
      else if (tx.type === 'benevolence') benevolence += amt;
      else if (tx.type === 'savings') savings += amt;
    });

    const totalGiving = tithes + offerings + benevolence;
    const expectedTithe = Math.round(income * 0.1);
    const monthNetOnly = income - expense - totalGiving - savings;
    const totalAvailableBalance = carriedForwardBalance + monthNetOnly;

    return {
      income,
      expense,
      tithes,
      totalGiving,
      savings,
      expectedTithe,
      monthNetOnly,
      totalAvailableBalance,
    };
  }, [monthlyTransactions, carriedForwardBalance]);

  const filteredTransactions = monthlyTransactions.filter((t) => {
    if (activeFilter === 'expense') return t.type === 'expense';
    if (activeFilter === 'income') return t.type === 'income';
    if (activeFilter === 'savings') return t.type === 'savings';
    if (activeFilter === 'giving') {
      return t.type === 'tithe' || t.type === 'offering' || t.type === 'benevolence';
    }
    return true;
  });

  const openModal = (tType: TransactionType) => {
    setEditingTransaction(null);
    setModalDefaultType(tType);
    setShowAddModal(true);
  };

  const handleEditTransaction = (tx: Transaction) => {
    setEditingTransaction(tx);
    setShowAddModal(true);
  };

  const isTitheFulfilled =
    monthlyMetrics.expectedTithe > 0 && monthlyMetrics.tithes >= monthlyMetrics.expectedTithe;

  const filterToTxType = (key: 'income' | 'expense' | 'giving' | 'savings'): TransactionType => {
    if (key === 'giving') return 'tithe';
    return key;
  };

  const emptyHintLabel =
    activeFilter === 'income'
      ? isTamil
        ? 'வருமானம் இல்லை. சேர்க்க Income-ஐத் தட்டவும்.'
        : 'No income yet. Tap Income to add your first one.'
      : activeFilter === 'giving'
      ? isTamil
        ? 'தசமபாகம் இல்லை. சேர்க்க Tithe-ஐத் தட்டவும்.'
        : 'No tithes yet. Tap Tithe to add your first one.'
      : activeFilter === 'savings'
      ? isTamil
        ? 'சேமிப்பு இல்லை. சேர்க்க Savings-ஐத் தட்டவும்.'
        : 'No savings yet. Tap Savings to add your first one.'
      : isTamil
      ? 'செலவுகள் இல்லை. சேர்க்க Expense-ஐத் தட்டவும்.'
      : 'No expenses yet. Tap Expense to add your first one.';

  return (
    <GlassBackdrop>
      <Header
        leftSlot={
          <View style={styles.monthHeaderRow}>
            <TouchableOpacity onPress={handleResetToCurrentMonth} activeOpacity={0.8}>
              <Text style={[styles.editorialMonth, { color: theme.text }]}>{monthOnlyFormatted}</Text>
            </TouchableOpacity>
            <View style={styles.monthArrowsRow}>
              <TouchableOpacity
                onPress={handlePrevMonth}
                style={[styles.monthArrowBtn, { backgroundColor: theme.glassSurface, borderColor: theme.glassBorder }]}
              >
                <ChevronLeft size={14} color={theme.textLight} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleNextMonth}
                style={[styles.monthArrowBtn, { backgroundColor: theme.glassSurface, borderColor: theme.glassBorder }]}
              >
                <ChevronRight size={14} color={theme.textLight} />
              </TouchableOpacity>
            </View>
          </View>
        }
        subtitle={
          !isCurrentMonthNow
            ? `${selectedYear} · ${isTamil ? 'நடப்பு மாதத்திற்கு தலைப்பைத் தட்டவும்' : 'Tap month to jump to today'}`
            : `${selectedYear}`
        }
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* HERO BALANCE DISPLAY (Screenshot 4) */}
        <View style={styles.heroBalanceBlock}>
          <Text
            style={[
              styles.heroBalanceVal,
              { color: monthlyMetrics.totalAvailableBalance < 0 ? theme.danger : theme.text },
            ]}
          >
            {monthlyMetrics.totalAvailableBalance < 0 ? '-' : ''}
            {currencySym}
            {Math.abs(monthlyMetrics.totalAvailableBalance).toLocaleString()}
          </Text>
          <Text style={[styles.heroBalanceLabel, { color: theme.textMuted }]}>
            {isTamil ? 'இருப்பு' : 'Balance'}
          </Text>
        </View>

        {/* 4 CLEAN FILTER / ACTION PILLS (Screenshot 4) */}
        <View style={styles.pillsRow}>
          {(
            [
              { key: 'income', en: 'Income', ta: 'வரவு' },
              { key: 'expense', en: 'Expense', ta: 'செலவு' },
              { key: 'giving', en: 'Tithe', ta: 'தசமபாகம்' },
              { key: 'savings', en: 'Savings', ta: 'சேமிப்பு' },
            ] as const
          ).map((pill) => {
            const isSel = activeFilter === pill.key;
            return (
              <TouchableOpacity
                key={pill.key}
                style={[
                  styles.filterPill,
                  {
                    backgroundColor: isSel ? theme.pillActiveBg : theme.glassSurface,
                    borderColor: isSel ? theme.pillActiveBg : theme.glassBorder,
                  },
                ]}
                onPress={() => {
                  if (isSel) {
                    openModal(filterToTxType(pill.key));
                  } else {
                    setActiveFilter(pill.key);
                  }
                }}
                activeOpacity={0.82}
              >
                <Text
                  style={[
                    styles.filterPillText,
                    { color: isSel ? theme.pillActiveText : theme.text },
                  ]}
                >
                  {isTamil ? pill.ta : pill.en}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* 5 CLEAN SINGLE-ROW BREAKDOWN GLASS CARDS (Screenshot 4) */}
        <View style={styles.breakdownStack}>
          <GlassCard radius={18} contentStyle={styles.breakdownRowContent}>
            <View>
              <Text style={[styles.breakdownTitle, { color: theme.text }]}>
                {isTamil ? 'முன் இருப்பு' : 'Carried forward'}
              </Text>
              <Text style={[styles.breakdownSub, { color: theme.textMuted }]}>
                {isTamil ? `${prevMonthNameFormatted} மாதத்திலிருந்து` : `From ${prevMonthNameFormatted}`}
              </Text>
            </View>
            <Text style={[styles.breakdownVal, { color: theme.text }]}>
              {carriedForwardBalance > 0 ? '+' : carriedForwardBalance < 0 ? '-' : ''}
              {currencySym}
              {Math.abs(carriedForwardBalance).toLocaleString()}
            </Text>
          </GlassCard>

          <GlassCard
            radius={18}
            onPress={() => openModal('income')}
            contentStyle={styles.breakdownRowContent}
          >
            <View>
              <Text style={[styles.breakdownTitle, { color: theme.text }]}>
                {isTamil ? 'வருமானம்' : 'Income'}
              </Text>
              <Text style={[styles.breakdownSub, { color: theme.textMuted }]}>
                {isTamil ? 'இந்த மாதம்' : 'This month'}
              </Text>
            </View>
            <Text style={[styles.breakdownVal, { color: theme.text }]}>
              {currencySym}
              {monthlyMetrics.income.toLocaleString()}
            </Text>
          </GlassCard>

          <GlassCard
            radius={18}
            onPress={() => openModal('expense')}
            contentStyle={styles.breakdownRowContent}
          >
            <View>
              <Text style={[styles.breakdownTitle, { color: theme.text }]}>
                {isTamil ? 'செலவு' : 'Expense'}
              </Text>
              <Text style={[styles.breakdownSub, { color: theme.textMuted }]}>
                {isTamil ? 'இந்த மாதம்' : 'This month'}
              </Text>
            </View>
            <Text style={[styles.breakdownVal, { color: theme.text }]}>
              {currencySym}
              {monthlyMetrics.expense.toLocaleString()}
            </Text>
          </GlassCard>

          <GlassCard
            radius={18}
            onPress={() => openModal('tithe')}
            contentStyle={styles.breakdownRowContent}
          >
            <View>
              <Text style={[styles.breakdownTitle, { color: theme.text }]}>
                {isTamil ? 'தசமபாகம்' : 'Tithe'}
              </Text>
              <Text style={[styles.breakdownSub, { color: theme.textMuted }]}>
                {isTamil
                  ? `10% இலக்கு ${currencySym}${monthlyMetrics.expectedTithe.toLocaleString()}, ${isTitheFulfilled ? 'நிறைவு' : 'நிலுவை'}`
                  : `10% goal ${currencySym}${monthlyMetrics.expectedTithe.toLocaleString()}, ${isTitheFulfilled ? 'fulfilled' : 'pending'}`}
              </Text>
            </View>
            <Text style={[styles.breakdownVal, { color: theme.text }]}>
              {currencySym}
              {monthlyMetrics.totalGiving.toLocaleString()}
            </Text>
          </GlassCard>

          <GlassCard
            radius={18}
            onPress={() => openModal('savings')}
            contentStyle={styles.breakdownRowContent}
          >
            <View>
              <Text style={[styles.breakdownTitle, { color: theme.text }]}>
                {isTamil ? 'சேமிப்பு' : 'Savings'}
              </Text>
              <Text style={[styles.breakdownSub, { color: theme.textMuted }]}>
                {isTamil ? 'இந்த மாதம்' : 'This month'}
              </Text>
            </View>
            <Text style={[styles.breakdownVal, { color: theme.text }]}>
              {currencySym}
              {monthlyMetrics.savings.toLocaleString()}
            </Text>
          </GlassCard>
        </View>

        {/* FILTERED TRANSACTIONS LIST OR EMPTY PROMPT */}
        {filteredTransactions.length > 0 ? (
          <View style={styles.txSection}>
            <View style={styles.txSectionHeader}>
              <Text style={[styles.txSectionTitle, { color: theme.text }]}>
                {isTamil ? 'பரிவர்த்தனைகள்' : 'Transactions'}
              </Text>
              <TouchableOpacity
                onPress={() => openModal(filterToTxType(activeFilter))}
                style={[styles.addTxChip, { backgroundColor: theme.primary }]}
              >
                <Plus size={12} color="#090C12" />
                <Text style={styles.addTxChipText}>{isTamil ? 'சேர்' : 'Add'}</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.txList}>
              {filteredTransactions.map((tx) => {
                const isInc = tx.type === 'income';
                return (
                  <GlassCard
                    key={tx.id}
                    radius={18}
                    onPress={() => handleEditTransaction(tx)}
                    contentStyle={styles.txRowContent}
                  >
                    <View style={{ flex: 1, paddingRight: 10 }}>
                      <Text style={[styles.txCategory, { color: theme.text }]}>{tx.category}</Text>
                      <Text style={[styles.txMeta, { color: theme.textMuted }]} numberOfLines={1}>
                        {formatDateDDMMYYYY(tx.date)}
                        {tx.recipientOrSource ? ` · ${tx.recipientOrSource}` : ''}
                        {tx.note ? ` · ${tx.note}` : ''}
                      </Text>
                    </View>

                    <View style={styles.txRight}>
                      <Text
                        style={[
                          styles.txAmount,
                          { color: isInc ? theme.incomeColor : theme.text },
                        ]}
                      >
                        {isInc ? '+' : '-'}
                        {currencySym}
                        {tx.amount.toLocaleString()}
                      </Text>
                      <TouchableOpacity
                        onPress={() => handleEditTransaction(tx)}
                        hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
                      >
                        <Edit3 size={13} color={theme.textMuted} />
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => deleteTransaction(tx.id)}
                        hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
                      >
                        <Trash2 size={13} color={theme.textMuted} />
                      </TouchableOpacity>
                    </View>
                  </GlassCard>
                );
              })}
            </View>
          </View>
        ) : (
          <TouchableOpacity
            onPress={() => openModal(filterToTxType(activeFilter))}
            activeOpacity={0.75}
            style={styles.emptyPromptWrap}
          >
            <Text style={[styles.emptyPromptText, { color: theme.textMuted }]}>
              {emptyHintLabel}
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      <AddTransactionModal
        visible={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          setEditingTransaction(null);
        }}
        defaultType={editingTransaction ? editingTransaction.type : modalDefaultType}
        defaultDate={
          editingTransaction
            ? formatDateDDMMYYYY(editingTransaction.date)
            : isCurrentMonthNow
            ? getTodayDDMMYYYY()
            : formatDateDDMMYYYY(currentViewDate)
        }
        transactionToEdit={editingTransaction}
      />
    </GlassBackdrop>
  );
});

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: spacing.lg + 2,
    paddingTop: spacing.xs,
    paddingBottom: 112,
  },
  monthHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  editorialMonth: {
    fontSize: 33,
    fontWeight: '800',
    fontStyle: 'italic',
    letterSpacing: -0.9,
    lineHeight: 38,
  },
  monthArrowsRow: {
    flexDirection: 'row',
    gap: 5,
    marginTop: 2,
  },
  monthArrowBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroBalanceBlock: {
    marginTop: spacing.sm,
    marginBottom: spacing.xl,
  },
  heroBalanceVal: {
    fontSize: 48,
    fontWeight: '800',
    letterSpacing: -1.5,
    lineHeight: 54,
  },
  heroBalanceLabel: {
    fontSize: 13.5,
    fontWeight: '400',
    marginTop: 4,
  },
  pillsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: spacing.md + 2,
  },
  filterPill: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
  },
  filterPillText: {
    fontSize: 13,
    fontWeight: '700',
  },
  breakdownStack: {
    gap: 10,
  },
  breakdownRowContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
  },
  breakdownTitle: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  breakdownSub: {
    fontSize: 12.5,
    marginTop: 2,
  },
  breakdownVal: {
    fontSize: 16,
    fontWeight: '700',
  },
  txSection: {
    marginTop: spacing.xl,
  },
  txSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm + 2,
  },
  txSectionTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  addTxChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: borderRadius.pill,
  },
  addTxChipText: {
    color: '#090C12',
    fontSize: 11.5,
    fontWeight: '800',
  },
  txList: {
    gap: 8,
  },
  txRowContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
  },
  txCategory: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  txMeta: {
    fontSize: 12,
    marginTop: 2,
  },
  txRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  txAmount: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  emptyPromptWrap: {
    marginTop: spacing.lg + 2,
  },
  emptyPromptText: {
    fontSize: 13.5,
    lineHeight: 20,
  },
});
