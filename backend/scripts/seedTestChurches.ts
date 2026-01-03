/**
 * 🌱 SEED DE IGREJAS DE TESTE
 * 
 * Cria igrejas de exemplo com diferentes planos para testar o sistema
 */

import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_KEY || ''
);

interface TestChurch {
  name: string;
  plan: string;
  active: boolean;
  modules_config: {
    barnabe?: boolean;
    g12?: boolean;
    m12?: boolean;
  };
}

const testChurches: TestChurch[] = [
  {
    name: 'Igreja Teste - Plano Free',
    plan: 'free',
    active: true,
    modules_config: {
      barnabe: false,
      g12: false,
      m12: false
    }
  },
  {
    name: 'Igreja Teste - Plano Básico',
    plan: 'basico',
    active: true,
    modules_config: {
      barnabe: false,
      g12: false,
      m12: false
    }
  },
  {
    name: 'Igreja Teste - Plano Pastor',
    plan: 'pastor',
    active: true,
    modules_config: {
      barnabe: true, // Barnabé ativo
      g12: false,
      m12: false
    }
  },
  {
    name: 'Igreja Teste - Plano Teólogo',
    plan: 'teologo',
    active: true,
    modules_config: {
      barnabe: false, // Hub completo apenas
      g12: false,
      m12: false
    }
  },
  {
    name: 'Igreja Teste - Plano Premium',
    plan: 'premium',
    active: true,
    modules_config: {
      barnabe: true,
      g12: false,
      m12: false
    }
  },
  {
    name: 'Igreja Teste - Plano Enterprise',
    plan: 'enterprise',
    active: true,
    modules_config: {
      barnabe: true,
      g12: false,
      m12: false
    }
  },
  {
    name: 'Igreja Teste - Plano Corporate',
    plan: 'corporate',
    active: true,
    modules_config: {
      barnabe: true,
      g12: false,
      m12: false
    }
  },
  {
    name: 'Igreja Inativa - Teste',
    plan: 'pastor',
    active: false, // Igreja desativada
    modules_config: {
      barnabe: false,
      g12: false,
      m12: false
    }
  }
];

async function seedTestChurches() {
  console.log('🌱 Iniciando seed de igrejas de teste...\n');

  try {
    // Verificar se já existem igrejas de teste
    const { data: existingChurches, error: checkError } = await supabase
      .from('churches')
      .select('id, name')
      .ilike('name', '%Teste%');

    if (checkError) {
      console.error('❌ Erro ao verificar igrejas existentes:', checkError);
      return;
    }

    if (existingChurches && existingChurches.length > 0) {
      console.log('⚠️  Já existem igrejas de teste cadastradas:');
      existingChurches.forEach((church: any) => {
        console.log(`   - ${church.name} (${church.id})`);
      });
      console.log('\n❓ Deseja continuar e criar mais igrejas de teste? (pode causar duplicatas)');
      console.log('   Para limpar, execute: npm run db:clean-test-data\n');
    }

    let successCount = 0;
    let errorCount = 0;

    for (const church of testChurches) {
      console.log(`📍 Criando: ${church.name}...`);

      const { data, error } = await supabase
        .from('churches')
        .insert({
          name: church.name,
          plan: church.plan,
          active: church.active,
          modules_config: church.modules_config,
          created_at: new Date().toISOString()
        })
        .select()
        .single();

      if (error) {
        console.error(`   ❌ Erro: ${error.message}`);
        errorCount++;
      } else {
        console.log(`   ✅ Criada com sucesso! ID: ${data.id}`);
        console.log(`      Plano: ${church.plan.toUpperCase()}`);
        console.log(`      Barnabé: ${church.modules_config.barnabe ? 'ATIVO' : 'INATIVO'}`);
        console.log(`      Status: ${church.active ? 'ATIVA' : 'INATIVA'}\n`);
        successCount++;
      }
    }

    console.log('\n📊 Resumo:');
    console.log(`   ✅ Criadas com sucesso: ${successCount}`);
    console.log(`   ❌ Erros: ${errorCount}`);
    console.log(`   📝 Total: ${testChurches.length}\n`);

    console.log('🎉 Seed concluído!');
    console.log('💡 Acesse o Admin Dashboard em: http://localhost:8080/admin\n');

  } catch (error) {
    console.error('❌ Erro fatal durante seed:', error);
  }
}

async function cleanTestData() {
  console.log('🧹 Limpando igrejas de teste...\n');

  try {
    const { data, error } = await supabase
      .from('churches')
      .delete()
      .ilike('name', '%Teste%')
      .select();

    if (error) {
      console.error('❌ Erro ao limpar dados:', error);
      return;
    }

    console.log(`✅ ${data?.length || 0} igreja(s) de teste removida(s)\n`);

    if (data && data.length > 0) {
      console.log('Igrejas removidas:');
      data.forEach((church: any) => {
        console.log(`   - ${church.name} (${church.id})`);
      });
    }

    console.log('\n🎉 Limpeza concluída!\n');

  } catch (error) {
    console.error('❌ Erro fatal durante limpeza:', error);
  }
}

// Execução
const args = process.argv.slice(2);

if (args.includes('--clean')) {
  cleanTestData();
} else {
  seedTestChurches();
}

// Para executar:
// npx ts-node backend/hub/scripts/seedTestChurches.ts
// npx ts-node backend/hub/scripts/seedTestChurches.ts --clean
